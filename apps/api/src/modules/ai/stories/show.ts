import type { Story } from './story'

export const show: Story = {
  brief:
    'A television show, live, and the student is pulled out of the audience to play. Several people claim the same thing; only one of them is telling the truth. The student finds out by asking, first an easy question and then a small awkward one. The quiet one nobody believed turns out to be real.',
  plan: [
    {
      kind: 'scene',
      about: 'Live on air: the host, the claim, the student pulled onto the stage.',
      core: true,
    },
    {
      kind: 'match',
      about: 'Five first questions about the topic, each with the question that comes after it.',
      core: true,
    },
    { kind: 'talk', about: 'The first guest: loud, sure, and caught out by details.', core: true },
    { kind: 'rule', about: 'The grammar the questions are made of.', core: true },
    { kind: 'race', about: 'Six short questions to finish before the light goes red.' },
    {
      kind: 'talk',
      about: 'The last guest: quiet, unlikely, with details nobody could invent.',
      core: true,
    },
    { kind: 'quiz', about: 'The audience votes: five questions, answered from the two talks.' },
    { kind: 'order', about: 'What is said behind the curtain after the show.' },
    {
      kind: 'wheel',
      about: 'The student sits in the chair: questions about their own life around the topic.',
    },
    { kind: 'write', about: 'The next show, invented by the student.', core: true },
  ],
  example: {
    title: 'Live on TV: who feeds the sharks?',
    description:
      'Three people say they feed sharks for a living, and two of them are actors. Ask the right questions on a live TV show and find the real one.',
    level: 'A2',
    tags: ['speaking', 'present simple', 'questions', 'jobs', 'tv show'],
    pages: [
      {
        kind: 'scene',
        title: 'Ten seconds to live TV',
        text: 'The lights are hot. A hundred people are sitting in the dark. There are three chairs on the stage, and three people in diving suits.',
        lines: [
          'Felicity Fox: Good evening! These three people say: “I feed sharks for a living.”',
          'Felicity Fox: Two of them are actors! And who is going to find the real one? You, in row four!',
          'You: Me? I only came for the free sandwich.',
          'Felicity Fox: Wonderful! What do you do?',
          'You: I’m learning English.',
          'Felicity Fox: Then ask them something. In English. Now!',
        ],
        tip: {
          title: 'Good questions',
          text: 'Do you…? opens the door. How often…? and What do you do first? go inside. An actor has an answer to the first question. The third one is harder.',
        },
      },
      {
        kind: 'match',
        title: 'Ask, and ask again',
        task: 'The producer gives you a card with five questions. Which one comes next?',
        pairs: [
          ['Where do you work?', 'What can you see from the window?'],
          ['What time do you start?', 'And what do you do first?'],
          ['Do you work alone?', 'Who helps you when there’s a problem?'],
          ['What do you wear at work?', 'How long does it take to put it on?'],
          ['Do you like your job?', 'What’s the worst part of it?'],
        ],
      },
      {
        kind: 'talk',
        title: 'Chair number one',
        task: 'He has a golden watch and very white teeth. You have three questions.',
        who: 'Captain Blake',
        you: 'Player',
        turns: [
          {
            says: 'Good evening. I’m Blake. I feed sharks. Every day. With my hands.',
            mood: 'happy',
            best: {
              say: 'How many sharks do you feed?',
              back: 'How many? Er… all of them.',
              mood: 'worried',
            },
            others: [
              {
                say: 'How many sharks you feed?',
                back: 'Is that a question?',
                mood: 'surprised',
                why: 'Don’t forget do: How many sharks do you feed?',
              },
              {
                say: 'Wow! You’re my hero!',
                back: 'Thank you. Any more questions?',
                mood: 'happy',
                why: 'Hero or actor? Find out first.',
              },
            ],
          },
          {
            says: 'They love me. I know all their names.',
            mood: 'happy',
            best: {
              say: 'What does the biggest one eat?',
              back: 'He eats… sandwiches. Very big sandwiches.',
              mood: 'worried',
            },
            others: [
              {
                say: 'What do the biggest one eat?',
                back: 'Do… does… now I’m nervous too.',
                mood: 'worried',
                why: 'One shark: What does it eat?',
              },
              {
                say: 'What are their names?',
                back: 'Sharky. Sharky Two. And Kevin.',
                mood: 'happy',
                why: 'Not bad! But names are easy to invent. Food is harder.',
              },
            ],
          },
          {
            says: 'I start at midnight. Sharks are always hungry at midnight.',
            mood: 'calm',
            best: {
              say: 'And what do you do first?',
              back: 'First I… I turn on the sea.',
              mood: 'surprised',
            },
            others: [
              {
                say: 'Are you go there by car?',
                back: 'Am I go? Do I go?',
                mood: 'surprised',
                why: 'Go takes do: Do you go there by car?',
              },
              {
                say: 'I’m hungry at midnight too.',
                back: 'You see? You and the sharks: the same!',
                mood: 'happy',
                why: 'So true. But that was your last question.',
              },
            ],
          },
        ],
      },
      {
        kind: 'rule',
        title: 'Do, does and how often',
        text: 'You work at night. → Do you work at night?\nHe feeds the fish. → Does he feed the fish?\nShe sleeps on the boat. → How often does she sleep on the boat?',
        task: 'The screen with your questions is broken. Write the missing words.',
        sentences: [
          'What time [does] he get up?',
          '[Do] you swim every day?',
          'She [works] six days a week. (work)',
          'How often [does] your boss swim with you?',
          'Where [do] the sharks sleep?',
        ],
      },
      {
        kind: 'race',
        title: 'The light is going red',
        task: 'The audience is shouting. Finish each question before the light goes red.',
        sentences: [
          'What time [does] the show finish?',
          '[Do] they bite?',
          'Why [does] he wear a golden watch?',
          'How often [do] you have a day off?',
          'What [does] your mother think about it?',
          'Where [do] you buy fish?',
        ],
      },
      {
        kind: 'talk',
        title: 'Chair number three',
        task: 'She’s very small, and her feet don’t touch the floor. Somebody in the audience is laughing. Three questions.',
        who: 'Granny Kim',
        you: 'Player',
        turns: [
          {
            says: 'Hello, dear. I’m Kim. I’m seventy-one, and my feet are cold.',
            mood: 'calm',
            best: {
              say: 'Good evening, Kim. How often do you feed the sharks?',
              back: 'Twice a week. Tuesdays and Fridays.',
              mood: 'calm',
            },
            others: [
              {
                say: 'How often are you feed the sharks?',
                back: 'How often do I, dear. Twice a week.',
                mood: 'happy',
                why: 'Feed takes do: How often do you feed…?',
              },
              {
                say: 'Aren’t you too old for sharks?',
                back: 'The sharks are older.',
                mood: 'cross',
                why: 'Ouch. Ask about the job, not about her age.',
              },
            ],
          },
          {
            says: 'People think they eat all day. They don’t.',
            mood: 'calm',
            best: {
              say: 'What do you give them?',
              back: 'Squid. I cut it up at home. My neighbours never visit me.',
              mood: 'happy',
            },
            others: [
              {
                say: 'What you give them?',
                back: 'What do I give them? Squid, dear.',
                mood: 'calm',
                why: 'The question needs do: What do you give them?',
              },
              {
                say: 'Do they eat people?',
                back: 'Only on television.',
                mood: 'happy',
                why: 'Everybody asks that. What she gives them tells you more.',
              },
            ],
          },
          {
            says: 'And the worst part isn’t the teeth. It’s the smell.',
            mood: 'worried',
            best: {
              say: 'How long does it take to wash it off?',
              back: 'Three days. Come closer.',
              mood: 'happy',
            },
            others: [
              {
                say: 'I don’t smell nothing.',
                back: 'Then come closer, dear.',
                mood: 'happy',
                why: 'One “not” is enough: I don’t smell anything.',
              },
              {
                say: 'Ugh!',
                back: 'That’s what my husband says.',
                mood: 'calm',
                why: 'Go on asking: an actor doesn’t know about the smell.',
              },
            ],
          },
        ],
      },
      {
        kind: 'quiz',
        title: 'The audience votes',
        task: 'A hundred people are holding their breath. What do you know?',
        questions: [
          {
            question: 'How often does Kim feed the sharks?',
            right: 'Twice a week.',
            wrong: ['Every day at midnight.', 'Once a year.'],
          },
          {
            question: 'What does Blake give them?',
            right: 'Very big sandwiches.',
            wrong: ['Squid.', 'Nothing. He’s afraid of them.'],
          },
          {
            question: 'What does Blake do first at work?',
            right: 'He “turns on the sea”.',
            wrong: ['He cuts up the fish.', 'He looks at his watch.'],
          },
          {
            question: 'What’s the worst part of Kim’s job?',
            right: 'The smell.',
            wrong: ['The teeth.', 'The cold feet.'],
          },
          {
            question: 'So who really feeds the sharks?',
            right: 'Kim, on chair number three.',
            wrong: ['Blake, on chair number one.', 'Kevin.'],
          },
        ],
      },
      {
        kind: 'order',
        title: 'Behind the curtain',
        task: 'The show is over. Blake and Kim are talking behind the curtain. Who says what, and when?',
        lines: [
          'Captain Blake: Excuse me, Kim. Can I ask you something?',
          'Granny Kim: Of course, dear. But quickly, I’m hungry.',
          'Captain Blake: Do sharks really eat only twice a week?',
          'Granny Kim: Yes. They aren’t like actors.',
          'Captain Blake: I’d like to see them one day.',
          'Granny Kim: Come on Tuesday. And wear old shoes.',
          'Captain Blake: Why old shoes?',
          'Granny Kim: You’ll see.',
        ],
      },
      {
        kind: 'wheel',
        title: 'Your turn in the chair',
        task: 'Now the audience asks you. Answer in two or three sentences. One of your answers may be a lie!',
        questions: [
          'What do you do before you speak to anybody in the morning?',
          'Which job would you never do? Why?',
          'What do people always ask you?',
          'What do you do when you can’t sleep?',
          'What does your best friend do all day?',
          'What can you do that nobody believes?',
          'How often do you do something for the first time?',
          'Which famous person would you like to work with?',
        ],
      },
      {
        kind: 'write',
        title: 'Next Saturday at eight',
        task: 'Invent the next show! Choose a strange job. What does the real person say about it? And what does the actor say that gives them away?',
        least: 40,
        most: 120,
        help: 'She starts…, he never…, they always… And how often?',
      },
    ],
  },
}
