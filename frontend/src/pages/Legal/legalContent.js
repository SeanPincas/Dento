// The wording of the Privacy Policy and Terms of Use. It describes what the
// code does today, so change it whenever what is collected or shared changes.
export const CONTACT_EMAIL = 'seanpincas28@gmail.com'
export const UPDATED = '23 December 2026'

export const PRIVACY = {
  title: 'Privacy Policy',
  kanji: '個人情報',
  intro: 'Dento is a portfolio demo of a food delivery site. No food is delivered and no real money is taken, so please use made-up delivery details.',
  sections: [
    {
      heading: 'What we collect',
      items: [
        'Account: your name, email and password. The password is stored only in scrambled (hashed) form.',
        'Guest account: a random temporary account, deleted after 3 days.',
        'Your order slip and orders: dishes, totals, status and date.',
        'Delivery details you type at checkout: name, email, address and phone number.',
      ],
    },
    {
      heading: 'Why we collect it',
      items: ['To sign you in, keep your order slip, take payment, show your order and let the kitchen screen prepare it. We rely on your consent, and we do not sell your data or use it for advertising.'],
    },
    {
      heading: 'Who can see it',
      items: [
        'Whoever is given access to the demo admin screen can see orders, including delivery details.',
        'Stripe handles payment on its own page. Dento never sees or stores card numbers.',
        'MongoDB Atlas (database), Render (server) and Vercel (website) host the demo and keep their own technical logs.',
        'Google Fonts supplies the typefaces, so Google receives your network address when a page loads.',
      ],
    },
    {
      heading: 'The chat assistant, Akari',
      items: [
        'Many questions are answered by fixed rules. Others are sent to Anthropic, the company behind the Claude AI model, to write the reply.',
        'What goes to Anthropic: your message, menu information and, if you ask about orders, the dishes, total, status and date of your paid orders. Your name, email and address are not attached.',
        'Dento does not save your chat messages. The chat is cleared when you reload the page.',
        'We keep daily usage counts against your account, or a scrambled form of your network address, for 40 days.',
        'Please do not type passwords, card numbers or addresses into the chat.',
        'Anthropic handles what it receives under its own policy: https://www.anthropic.com/legal/privacy',
      ],
    },
    {
      heading: 'On your device',
      items: ['Your browser stores a sign-in token and a few display choices. Dento uses no advertising or analytics cookies.'],
    },
    {
      heading: 'How long we keep it',
      items: ['Guest accounts are removed after 3 days. Other accounts and order records stay until you ask us to delete them.'],
    },
    {
      heading: 'Your rights',
      items: [
        'Under the Data Privacy Act of 2012 (Republic Act 10173) you may ask to be informed, to see, correct, delete or receive a copy of your data, to object to its use, and to claim damages.',
        `To do any of these, email ${CONTACT_EMAIL}. You may also complain to the National Privacy Commission.`,
      ],
    },
  ],
}

export const TERMS = {
  title: 'Terms of Use',
  kanji: '利用規約',
  intro: 'By using Dento you agree to these terms.',
  sections: [
    {
      heading: 'A demo, not a restaurant',
      items: ['Dento is a portfolio project. Orders are not cooked or delivered, and the site may change, stop or lose data without notice.'],
    },
    {
      heading: 'Accounts',
      items: ['Keep your password to yourself and give only information you are allowed to share. Guest accounts expire after 3 days.'],
    },
    {
      heading: 'Orders and payment',
      items: [
        'Payments run in Stripe test mode. Use the test card shown at checkout, never a real one.',
        'Prices are in Philippine pesos and a delivery fee is added at checkout.',
        'In the chat, dishes you have confirmed can be added to but not reduced.',
        'Because no real money moves, there are no refunds.',
      ],
    },
    {
      heading: 'Food information and the assistant',
      items: [
        'Ingredients, allergens and nutrition are sample information and may be incomplete or wrong. Do not rely on them for allergies or health decisions.',
        'Akari can make mistakes and does not give medical advice. Check your order list before you confirm.',
      ],
    },
    {
      heading: 'Fair use',
      items: ['Do not try to break, overload or misuse the site or the assistant. Usage limits apply and access may be removed.'],
    },
    {
      heading: 'Contact',
      items: [`Questions about these terms: ${CONTACT_EMAIL}.`],
    },
  ],
}
