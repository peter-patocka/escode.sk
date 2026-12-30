/**
 * All factual copy of the Escode website lives here, taken from the previous
 * escode.sk site (spelling corrected). Edit content here, not in components.
 */

export const company = {
  name: 'Escode s.r.o.',
  tagline: 'Software Development, Testing and Consulting Services',
  street: 'Orenburská 33',
  city: 'Bratislava',
  zip: '821 06',
  email: 'escode@escode.sk',
  phone: '+421 917 595 007',
  phoneHref: 'tel:+421917595007',
  // The Escode API's public endpoint for this form (escode-api, EscodeController).
  formEndpoint: 'https://api.escode.sk/api/public/escode/contact-requests',
};

export const whyUs = {
  title: 'Why Us?',
  intro: 'Your ingenious ideas. Our state-of-the-art approach and goal oriented focus.',
};

export type ServiceId = 'testing' | 'teambuilding' | 'trainings' | 'english';

export interface Service {
  id: ServiceId;
  key: string;
  title: string;
  text: string;
  tags: string[];
}

export const services: Service[] = [
  {
    id: 'testing',
    key: 'F1',
    title: 'Testing activities',
    text:
      'Bring us your projects and we can provide the testing strategy made specifically for you. We analyze the available tools on the market and offer you the know-how and set up of the processes.',
    tags: ['testing strategy', 'tool analysis', 'process set-up'],
  },
  {
    id: 'teambuilding',
    key: 'F2',
    title: 'Team Building',
    text:
      'We will create team building packages suited for your employees, targeting their creative thinking in order to deepen their solving skills as well as build trust within the team.',
    tags: ['creative thinking', 'problem solving', 'trust'],
  },
  {
    id: 'trainings',
    key: 'F3',
    title: 'Professional Trainings',
    text:
      'We offer educational packages, where we broaden the knowledge of your employees. We can teach them how to use new processes, write test scripts based on the UML diagrams, decide which input parameters to test and so much more.',
    tags: ['new processes', 'UML → test scripts', 'input parameters'],
  },
  {
    id: 'english',
    key: 'F4',
    title: 'English Lectures',
    text:
      'We offer lectures focused on grammar, vocabulary, speaking, reading, debating based on the needs of your employees. We can also provide translations of documents.',
    tags: ['grammar', 'vocabulary', 'speaking', 'reading', 'debating', 'translations'],
  },
];

export const process = [
  {
    n: '01',
    title: 'Analyze',
    text:
      'We will analyze the specifications of the project in your area looking for ways to improve test cases and reflect behaviour of a real user.',
  },
  {
    n: '02',
    title: 'Test',
    text:
      'We will execute and review both manual and automated test cases, focused on end-to-end testing and API integration tests, performance and security tests.',
  },
  {
    n: '03',
    title: 'Report',
    text:
      'We will provide detailed reports as well as the summary of the test results. Revise the test plans and update the test scenarios accordingly.',
  },
];

export const success = {
  terms: ['Communication', 'Defined requirements'],
  result: 'SUCCESS',
  text:
    'Businesses know that a programmer has a different view on testing the product which was coded by him. There is also discrepancy between a tech savvy tester with a full knowledge of application and a new customer finding the application by accident. We provide the out-sourced testing of your application by different types of actual users.',
  personas: [
    { id: 'programmer', label: 'The programmer', note: 'Coded the product, so sees testing it differently.' },
    { id: 'tester', label: 'The tech-savvy tester', note: 'Tech savvy, with a full knowledge of the application.' },
    { id: 'customer', label: 'The new customer', note: 'Finds the application by accident.' },
  ],
};

export const teambuilding = [
  {
    id: 'rpg',
    title: 'RPG Teambuilding',
    text:
      'Role Playing Games such as Dungeons & Dragons provide the players with new challenges and allow them to create a story together where they overcome the obstacles thrown in their way by the Game Master. These challenges can be tailored to your industry and the experience from playing together results in better communication within the team while solving their regular work problems.',
  },
  {
    id: 'workshops',
    title: 'Creative Workshops',
    text:
      'Our range of services include creative workshops, where your employees can choose a topic based on their interests whether it is a movie, books series, games or anything else. We will find a useful DIY project and provide all of the materials together with steps within a given time-frame for your employees to finish the project and take their final product home.',
  },
];

export const workshopTopics = ['a movie', 'a book series', 'games', 'anything else'];

export const quotes = [
  {
    text: 'A plan is the example of what could happen, not a prediction of what will happen.',
    author: 'Kent Beck',
    theme: 'Software Testing',
  },
  { text: 'The only way to go fast, is to go well.', author: 'Robert C. Martin', theme: 'Clean Architecture' },
  { text: 'First, solve the problem. Then, write the code.', author: 'John Johnson', theme: 'Software Development' },
  {
    text: 'Quality is a product of a conflict between programmers and testers.',
    author: 'Yegor Bugayenko',
    theme: 'Quality Assurance',
  },
  {
    text: 'Any fool can write code that a computer can understand. Good programmers write code that humans can understand.',
    author: 'Martin Fowler',
    theme: '',
  },
];

export const contactCopy = {
  title: 'Contact form',
  text: "If you have any questions or inquiries, please, don't hesitate to contact us.",
  success: 'Thank you! Your message has been sent.',
  error: 'Unable to send your message. Please try again in a moment.',
  tooMany: 'Too many messages from this connection. Please try again in a few minutes.',
};

export const nav = [
  { id: 'services', label: 'Services' },
  { id: 'process', label: 'Process' },
  { id: 'teambuilding', label: 'Teambuilding' },
  { id: 'contact', label: 'Contact' },
];
