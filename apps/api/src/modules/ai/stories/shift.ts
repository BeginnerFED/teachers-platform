import type { Story } from './story'

export const shift: Story = {
  brief:
    'A working day in a place where people come one after another, each of them odder than the last. It is the student’s first day. There is a boss with a strange rule, a guest who wants something small and impossible, and one real emergency that turns out well.',
  plan: [
    {
      kind: 'scene',
      about: 'The first minute at work: the place, the boss, one strange rule.',
      core: true,
    },
    { kind: 'memory', about: 'Six words this job cannot be done without.', core: true },
    {
      kind: 'talk',
      about: 'The first guest: friendly, with an ordinary wish and one odd detail.',
      core: true,
    },
    { kind: 'rule', about: 'The grammar or the phrases this job runs on.', core: true },
    { kind: 'quiz', about: 'Five quick situations: what do you say?' },
    {
      kind: 'talk',
      about: 'The emergency: a worried guest, something missing or broken, a funny way out.',
      core: true,
    },
    { kind: 'order', about: 'The strangest phone call of the day.' },
    { kind: 'listen', about: 'A short voice message from the boss.' },
    {
      kind: 'wheel',
      about: 'Quiet hour: questions about the student’s own life around the topic.',
    },
    {
      kind: 'write',
      about: 'A note for whoever works the next shift: what happened and what to look out for.',
      core: true,
    },
  ],
  example: {
    title: 'First day at the Pet Hotel',
    description:
      'Your first day at a hotel where the guests have tails. Check them in, answer the phone politely, and find the snake before its owner notices.',
    level: 'A2',
    tags: ['speaking', 'at work', 'hotel', 'polite requests'],
    pages: [
      {
        kind: 'scene',
        title: 'Five stars, no humans',
        text: 'It’s eight in the morning. There’s a sign on the door: PET HOTEL. FIVE STARS. NO HUMANS AFTER NINE.',
        lines: [
          'Greta: You’re the new receptionist? Good. We have three rules here.',
          'You: I’m listening.',
          'Greta: One: the guest is always right. Two: never open room six.',
          'You: Why? What’s in room six?',
          'Greta: Three: don’t ask about room six.',
        ],
        tip: {
          title: 'Your job today',
          text: 'Be kind to the animals, and even kinder to their owners. Could you…? and Would you like…? open every door in this hotel. Except room six.',
        },
      },
      {
        kind: 'memory',
        title: 'Five minutes to learn everything',
        task: 'Greta talks very fast. Find the pairs before the first guest barks.',
        pairs: [
          ['an owner', 'the pet belongs to this person'],
          ['a lead', 'you hold it when you walk a dog'],
          ['a cage', 'a small house with bars'],
          ['to feed', 'to give food to somebody'],
          ['to bite', 'to use your teeth'],
          ['a tail', 'it moves when a dog is happy'],
        ],
      },
      {
        kind: 'talk',
        title: 'Mr Biscuit wants a view',
        task: 'There’s a lady at the desk with a very fat cat in a blue hat. Check them in.',
        who: 'Mrs Lavender',
        you: 'Receptionist',
        turns: [
          {
            says: 'Good morning! This is Mr Biscuit. He would like a room with a view.',
            mood: 'happy',
            best: {
              say: 'Of course! Could I have your name, please?',
              back: 'Lavender. Mrs Lavender. And he’s Mr Biscuit, as I said.',
              mood: 'happy',
            },
            others: [
              {
                say: 'What’s your name?',
                back: 'Well! Nobody has asked me like that since school.',
                mood: 'cross',
                why: 'It’s correct, but at a desk “Could I have your name, please?” is kinder.',
              },
              {
                say: 'Cats don’t need a view.',
                back: 'Mr Biscuit, close your ears!',
                mood: 'surprised',
                why: 'Rule number one: the guest is always right.',
              },
            ],
          },
          {
            says: 'He sleeps fourteen hours a day, so he needs a quiet room.',
            mood: 'calm',
            best: {
              say: 'I’ll give him room two. It’s next to the garden.',
              back: 'A garden! He can look at the birds before he falls asleep.',
              mood: 'happy',
            },
            others: [
              {
                say: 'I give him room two.',
                back: 'You give it to him? When?',
                mood: 'worried',
                why: 'You’re deciding it now: I’ll give him room two.',
              },
              {
                say: 'All our rooms are loud.',
                back: 'Then why is it called a hotel?',
                mood: 'cross',
                why: 'Don’t stop at the problem. Say what you can do.',
              },
            ],
          },
          {
            says: 'And he only drinks warm milk. Is that a problem?',
            mood: 'worried',
            best: {
              say: 'Not at all. Would you like us to warm it every evening?',
              back: 'Every evening and every morning. You’re an angel!',
              mood: 'happy',
            },
            others: [
              {
                say: 'Do you want warm milk?',
                back: 'Me? No, dear. The cat.',
                mood: 'surprised',
                why: '“Would you like us to…?” offers your help.',
              },
              {
                say: 'Yes, it is a problem.',
                back: 'Then I am a problem too.',
                mood: 'cross',
                why: '“Is that a problem?” wants to hear “Not at all!”',
              },
            ],
          },
          {
            says: 'One last thing. Please don’t call him “kitty”. He was in a film once.',
            mood: 'calm',
            best: {
              say: 'I understand. Welcome, Mr Biscuit.',
              back: 'Look, he closed one eye! He likes you.',
              mood: 'happy',
            },
            others: [
              {
                say: 'OK. Come here, kitty!',
                back: 'Mr Biscuit, don’t bite. Not yet.',
                mood: 'cross',
                why: 'She asked you for exactly one thing.',
              },
              {
                say: 'Which film was it?',
                back: 'The one with the fish. He ate the fish.',
                mood: 'happy',
                why: 'A lovely question! But say hello to the star first.',
              },
            ],
          },
        ],
      },
      {
        kind: 'rule',
        title: 'Could, would, will',
        text: 'Could you open the door? → You need somebody’s help.\nWould you like a towel? → You offer something.\nI’ll call you tonight. → You decide it now, and you promise.',
        task: 'Greta wrote some sentences for the phone, and then her pen died. Write could, would or will.',
        sentences: [
          '[Could] you spell your dog’s name, please?',
          '[Would] you like a photo of him every day?',
          'Don’t worry, I [will] call the vet now.',
          '[Could] you bring his favourite toy tomorrow?',
          'We [will] keep room two for you.',
        ],
      },
      {
        kind: 'quiz',
        title: 'What do you say?',
        task: 'Five situations, and Greta is at lunch. What do you say?',
        questions: [
          {
            question: 'A big dog is standing at the front door and looking at you.',
            right: 'I’ll take him for a walk.',
            wrong: ['He’ll take me for a walk.', 'I take him for a walk yesterday.'],
          },
          {
            question: 'It’s raining. An owner comes in, cold and wet.',
            right: 'Would you like a towel?',
            wrong: ['Do you like towels?', 'Could you a towel?'],
          },
          {
            question: 'You can’t hear the man on the phone.',
            right: 'Could you say that again, please?',
            wrong: ['What do you want?', 'Say it again now.'],
          },
          {
            question: 'Somebody says: “Thank you so much!”',
            right: 'You’re welcome!',
            wrong: ['Please!', 'Yes, you are.'],
          },
          {
            question: 'Last night there were two rabbits in room three. Now there are nine.',
            right: 'Congratulations! I’ll find you a bigger room.',
            wrong: ['Would you like nine rabbits?', 'Could you stop, please?'],
          },
        ],
      },
      {
        kind: 'talk',
        title: 'Room six is open',
        task: 'Three o’clock. Room six is open, and room six is empty. Its owner is standing at the desk. Stay calm.',
        who: 'Mr Frost',
        you: 'Receptionist',
        turns: [
          {
            says: 'Hello! I’m here for Noodle. Two metres long, green, a little shy.',
            mood: 'happy',
            best: {
              say: 'Good afternoon, sir. Could you wait a moment, please?',
              back: 'Of course. Is everything all right?',
              mood: 'calm',
            },
            others: [
              {
                say: 'Who is Noodle?',
                back: 'My snake! Room six! Where is she?',
                mood: 'worried',
                why: 'Win some time first: Could you wait a moment, please?',
              },
              {
                say: 'She isn’t here.',
                back: 'NOT HERE?!',
                mood: 'surprised',
                why: 'It’s true, but slowly. First calm him down, then tell him.',
              },
            ],
          },
          {
            says: 'You’re very pale. Is there a problem with her room?',
            mood: 'worried',
            best: {
              say: 'The door was open, sir. She can’t be far. I’ll find her.',
              back: 'Oh dear. She does love warm, quiet places.',
              mood: 'worried',
            },
            others: [
              {
                say: 'No problem. No snake.',
                back: 'What do you mean, no snake?',
                mood: 'cross',
                why: 'Tell him what happened, and what you’ll do about it.',
              },
              {
                say: 'I’ll find she.',
                back: 'You’ll find who? Ah, her. Please do!',
                mood: 'worried',
                why: 'After the verb: find her, help him, call them.',
              },
            ],
          },
          {
            says: 'At home she always sleeps in my wife’s hat.',
            mood: 'calm',
            best: {
              say: 'In a hat… Would you like a coffee while I look?',
              back: 'Black, please. Why are you looking at that cat?',
              mood: 'surprised',
            },
            others: [
              {
                say: 'Your wife has a nice hat.',
                back: 'Thank you. But where is my snake?',
                mood: 'cross',
                why: 'That was a clue! Who in this hotel wears a hat?',
              },
              {
                say: 'Do you want coffee?',
                back: 'I want my snake!',
                mood: 'cross',
                why: '“Would you like…?” is softer, and he needs soft now.',
              },
            ],
          },
          {
            says: 'Wait. Is that cat… wearing my Noodle?',
            mood: 'surprised',
            best: {
              say: 'I’m so sorry, sir. I think they’re friends now.',
              back: 'Look at her. She’s smiling! One more night, please.',
              mood: 'happy',
            },
            others: [
              {
                say: 'It’s not my fault.',
                back: 'I didn’t ask whose fault it is.',
                mood: 'cross',
                why: 'Say sorry first. It costs nothing.',
              },
              {
                say: 'The cat is wearing a hat.',
                back: 'The hat has eyes!',
                mood: 'surprised',
                why: 'He can see that. Say sorry, and say why it’s all right.',
              },
            ],
          },
        ],
      },
      {
        kind: 'order',
        title: 'He doesn’t fit in the lift',
        task: 'A man is on the phone. The call is in the wrong order. Put it back together.',
        lines: [
          'You: Pet Hotel, good evening. How can I help you?',
          'Mr Poole: Hello! I’d like a room for Bruno, for two nights.',
          'You: Certainly. What kind of animal is Bruno?',
          'Mr Poole: He’s a horse. But a small one.',
          'You: How small is he, sir?',
          'Mr Poole: Well, he doesn’t fit in the lift.',
          'You: Then I’ll give him the garden. Is that all right?',
          'Mr Poole: Perfect! He loves breakfast outside.',
        ],
      },
      {
        kind: 'listen',
        title: 'A message from Greta',
        task: 'Greta has gone home, but her voice hasn’t. Listen to the message and write it down.',
        text: 'Don’t forget to feed the fish. And if the parrot asks you for money, please say no.',
      },
      {
        kind: 'wheel',
        title: 'The guests are asleep',
        task: 'It’s quiet at last, and the owners want to talk. Spin the wheel and answer. One minute for each question.',
        questions: [
          'Which animal would you like to be for one day? Why?',
          'Have you got a pet? If not, which one would you like?',
          'What was your first day at work or at school like?',
          'What do you say when somebody is rude to you?',
          'Describe the best hotel for humans.',
          'Which three rules would you write on your own front door?',
          'Which animal is most like your best friend?',
          'Who would be the worst guest in your house?',
        ],
      },
      {
        kind: 'write',
        title: 'For the night shift',
        task: 'Your shift is over. Leave a note for the person who works tonight: who is in which room, what they like, and what happened in room six.',
        least: 40,
        most: 100,
        help: 'Use could, would and will. And don’t forget the hat.',
      },
    ],
  },
}
