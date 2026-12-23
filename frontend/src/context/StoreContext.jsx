import { createContext, useEffect, useMemo, useRef, useState } from "react";
import { api } from "../services/api";
import { DELIVERY_FEE, MAX_ITEM_QUANTITY } from "../config";

export const StoreContext = createContext(null);

// The cart and UI actions on their own, in a value that never changes. Parts
// that only *do* things (a dish card's quantity buttons) read this one, so
// they don't re-render every time the cart or a pop-up changes.
export const StoreActionsContext = createContext(null);

const clampQuantity = (quantity) =>
    Math.max(0, Math.min(MAX_ITEM_QUANTITY, Math.floor(Number(quantity) || 0)));

const StoreContextProvider = (props) => {
    const [cartItems, setCartItems] = useState({});
    const [token, setToken] = useState("");
    // Signed in with "Continue as guest" (a throwaway account).
    const [isGuest, setIsGuest] = useState(() => localStorage.getItem("guest") === "1");
    const [food_list, setFoodList] = useState([]);
    // 'loading' until the first menu request answers, then 'ready' or 'error',
    // so an empty list is never mistaken for an empty menu.
    const [menuStatus, setMenuStatus] = useState("loading");

    // Shared UI state, so the navbar, bottom nav and pages can open the same
    // order slip, sign-in pop-up and search pop-up.
    const [slipOpen, setSlipOpen] = useState(false);
    const [showLogin, setShowLogin] = useState(false);
    const [showSearch, setShowSearch] = useState(false);
    // A request (from the slip sheet) to scroll to a dish card in the menu.
    const [locateRequest, setLocateRequest] = useState(null);
    const requestLocate = (itemId) => setLocateRequest({ itemId, at: Date.now() });

    // Ordering needs an account. A signed-out visitor who adds a dish gets the
    // sign-in pop-up (Login, Sign Up or Continue as Guest); the change they
    // tried is kept here and made as soon as they are signed in.
    const [pendingCartChange, setPendingCartChange] = useState(null);

    // The saved sign-in, also while it is still being checked on page load.
    const currentToken = () => token || localStorage.getItem("token") || "";

    const applyCartChange = async (change, authToken) => {
        const { type, itemId } = change;
        if (type === "add") {
            setCartItems((prev) => ({ ...prev, [itemId]: Math.min(MAX_ITEM_QUANTITY, (prev[itemId] ?? 0) + 1) }));
            await api.addToCart(authToken, itemId);
        } else if (type === "remove") {
            setCartItems((prev) => ({ ...prev, [itemId]: Math.max(0, (prev[itemId] ?? 0) - 1) }));
            await api.removeFromCart(authToken, itemId);
        } else if (type === "set") {
            const qty = clampQuantity(change.quantity);
            setCartItems((prev) => ({ ...prev, [itemId]: qty }));
            await api.setCartQuantity(authToken, itemId, qty);
        }
    };

    // Make a cart change, or ask the visitor to sign in first.
    const changeCart = async (change) => {
        const authToken = currentToken();
        if (authToken) return applyCartChange(change, authToken);
        if (change.type === "remove") return; // nothing on the slip yet
        setPendingCartChange(change);
        setShowLogin(true);
    };

    const addToCart = (itemId) => changeCart({ type: "add", itemId });
    const removeFromCart = (itemId) => changeCart({ type: "remove", itemId });
    // Set an exact quantity (typed into a dish card), 0 to MAX_ITEM_QUANTITY.
    const setItemQuantity = (itemId, quantity) => changeCart({ type: "set", itemId, quantity });

    // Closing the sign-in pop-up without signing in drops the waiting change.
    useEffect(() => {
        if (!showLogin && !currentToken()) setPendingCartChange(null);
    }, [showLogin]);

    const getTotalCartAmount = () =>
        Object.entries(cartItems ?? {}).reduce((total, [itemId, qty]) => {
            if (qty <= 0) return total;
            const item = food_list.find((product) => product._id === itemId);
            return item ? total + item.price * qty : total;
        }, 0);

    // Delivery is only charged when there is something in the cart.
    const getDeliveryFee = () => (getTotalCartAmount() === 0 ? 0 : DELIVERY_FEE);
    const getOrderTotal = () => getTotalCartAmount() + getDeliveryFee();

    // Number of plates ordered (2 Taiyaki + 1 tea = 3).
    const getCartCount = () =>
        Object.entries(cartItems ?? {}).reduce((count, [itemId, qty]) =>
            qty > 0 && food_list.some((item) => item._id === itemId) ? count + qty : count, 0);

    // Save a sign-in (from Login, Sign Up or Continue as Guest), load the
    // dishes saved on that account, then make the change that was waiting.
    const startSession = async (newToken, guest = false) => {
        localStorage.setItem("token", newToken);
        if (guest) localStorage.setItem("guest", "1");
        else localStorage.removeItem("guest");
        setToken(newToken);
        setIsGuest(guest);
        try {
            const cart = await api.getCart(newToken);
            if (cart.success) setCartItems(cart.cartData ?? {});
            if (pendingCartChange) await applyCartChange(pendingCartChange, newToken);
        } catch (error) {
            console.error("Could not load the order slip:", error);
        } finally {
            setPendingCartChange(null);
        }
    };

    const signOut = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("guest");
        setIsGuest(false);
        setToken("");
        setCartItems({}); // the slip belongs to the account that signed out
    };

    // Fetch the menu again (after the admin adds or removes a dish).
    const reloadMenu = async () => {
        const menu = await api.listFood();
        setFoodList(menu.data ?? []);
        setMenuStatus("ready");
    };

    // The first load, and "Try again" when it failed.
    const loadMenu = async () => {
        setMenuStatus("loading");
        try {
            const menu = await api.listFood();
            if (!menu.success) throw new Error(menu.message || "The menu request failed");
            setFoodList(menu.data ?? []);
            setMenuStatus("ready");
        } catch (error) {
            console.error("Could not load the menu:", error);
            setMenuStatus("error");
        }
    };

    useEffect(() => {
        async function loadData() {
            await loadMenu();

            const savedToken = localStorage.getItem("token");
            if (savedToken) {
                const cart = await api.getCart(savedToken);
                if (cart.success) {
                    setToken(savedToken);
                    // Back from Stripe, /verify decides what the slip shows
                    // (emptied after paying, reloaded after cancelling).
                    if (window.location.pathname !== "/verify") setCartItems(cart.cartData ?? {});
                } else {
                    // Expired or invalid sign-in (or a guest account that has been
                    // cleaned up): drop it so the user can sign in again.
                    localStorage.removeItem("token");
                    localStorage.removeItem("guest");
                    setIsGuest(false);
                }
            }
        }
        loadData();
    }, []);

    // Stable wrappers that always call the latest version of each action.
    const latestActions = useRef(null);
    // Load the slip saved on the signed-in account (after a cancelled payment).
    const reloadCart = async () => {
        const authToken = currentToken();
        if (!authToken) return;
        const cart = await api.getCart(authToken);
        if (cart.success) setCartItems(cart.cartData ?? {});
    };

    latestActions.current = { addToCart, removeFromCart, setItemQuantity, reloadCart };
    const actions = useMemo(() => ({
        addToCart: (itemId) => latestActions.current.addToCart(itemId),
        removeFromCart: (itemId) => latestActions.current.removeFromCart(itemId),
        setItemQuantity: (itemId, quantity) => latestActions.current.setItemQuantity(itemId, quantity),
        setSlipOpen,
        setShowLogin,
        setShowSearch,
        requestLocate: (itemId) => setLocateRequest({ itemId, at: Date.now() }),
        // After a paid order (the backend has emptied the saved slip too).
        clearCart: () => setCartItems({}),
        reloadCart: () => latestActions.current.reloadCart(),
    }), []);

    const contextValue = {
        food_list,
        menuStatus,
        loadMenu,
        reloadMenu,
        cartItems,
        addToCart,
        removeFromCart,
        setItemQuantity,
        getTotalCartAmount,
        getDeliveryFee,
        getOrderTotal,
        getCartCount,
        slipOpen,
        setSlipOpen,
        showLogin,
        setShowLogin,
        showSearch,
        setShowSearch,
        locateRequest,
        setLocateRequest,
        requestLocate,
        token,
        startSession,
        isGuest,
        signInToOrder: Boolean(pendingCartChange),
        signOut,
    };

    return (
        <StoreActionsContext.Provider value={actions}>
            <StoreContext.Provider value={contextValue}>
                {props.children}
            </StoreContext.Provider>
        </StoreActionsContext.Provider>
    );
};

export default StoreContextProvider;
