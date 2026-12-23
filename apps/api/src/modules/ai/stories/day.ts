import type { Story } from './story'

export const day: Story = {
  brief:
    'The student is a reporter and spends a day with somebody whose life is nothing like theirs. Hour by hour: what they do, how often, why. In the middle of all those habits there is one that does not fit, and behind it a small, warm secret.',
  plan: [
    {
      kind: 'scene',
      about: 'The start of the day: the place, the person, one thing the student did not expect.',
      core: true,
    },
    {
      kind: 'match',
      about: 'The verbs of this day, each with the rest of its sentence.',
      core: true,
    },
    {
      kind: 'talk',
      about: 'The first hours: the student asks about habits, the answers get odder.',
      core: true,
    },
    { kind: 'rule', about: 'The grammar of a normal day — or the teacher’s own.', core: true },
    { kind: 'sort', about: 'The student’s notes, in two parts of the day.' },
    {
      kind: 'talk',
      about: 'Somebody who knows the person: the habit that does not fit, and what is behind it.',
      core: true,
    },
    { kind: 'listen', about: 'A short letter or message that belongs to the secret.' },
    { kind: 'quiz', about: 'The magazine calls: five questions, answered from the pages before.' },
    { kind: 'wheel', about: 'Now the person asks the student about their own day.' },
    { kind: 'write', about: 'The article: one day in this life, and how it ends.', core: true },
  ],
  example: {
    title: 'One day with the island postman',
    description:
      'Twelve people, three hundred goats and one postman with a boat. Spend a day with him on his island, and find out who writes the pink letters.',
    level: 'A1',
    tags: ['speaking', 'daily routine', 'present simple', 'story'],
    pages: [
      {
        kind: 'scene',
        title: 'The six o’clock boat',
        text: 'It’s six in the morning. The sea is grey, and the sun is still in bed. You write for a magazine. Today your story is a man with a boat.',
        lines: [
          'Otto: Good morning! Are you from the magazine?',
          'You: Yes, I am. Is this your boat?',
          'Otto: It is. I’m the postman. I start at six every day.',
          'You: Every day? On Sundays too?',
          'Otto: On Sundays I only read the postcards. Come on!',
        ],
        tip: {
          title: 'Ask about a day',
          text: 'What time do you…? How often do you…? Words like always, usually and never stand before the verb: I never sleep on the boat.',
        },
      },
      {
        kind: 'match',
        title: 'What Otto does',
        task: 'This is Otto’s notebook. The goats ate half of it. Put the sentences together again.',
        pairs: [
          ['I get up', 'at five o’clock.'],
          ['I have breakfast', 'on the boat, with a goat.'],
          ['I take the letters', 'to twelve houses.'],
          ['I read', 'other people’s postcards.'],
          ['I go to bed', 'early, at nine.'],
        ],
      },
      {
        kind: 'talk',
        title: 'Breakfast with a goat',
        task: 'You’re on the boat, and you aren’t alone. Ask Otto about his morning.',
        who: 'Otto',
        you: 'Reporter',
        turns: [
          {
            says: 'I always have breakfast here: bread, cheese and Daisy.',
            mood: 'happy',
            best: {
              say: 'Who is Daisy?',
              back: 'My goat. Say hello, Daisy!',
              mood: 'happy',
            },
            others: [
              {
                say: 'You eat Daisy?',
                back: 'No! She eats my bread!',
                mood: 'surprised',
                why: 'Ask first: Who is Daisy?',
              },
              {
                say: 'Who Daisy is?',
                back: 'Who… is she? My goat!',
                mood: 'surprised',
                why: 'In a question the verb comes first: Who is Daisy?',
              },
            ],
          },
          {
            says: 'She comes with me every morning.',
            mood: 'calm',
            best: {
              say: 'What time does she get up?',
              back: 'At half past four. She’s my alarm clock.',
              mood: 'happy',
            },
            others: [
              {
                say: 'What time do she get up?',
                back: 'Does she. One goat: does.',
                mood: 'calm',
                why: 'He, she, it: What time does she get up?',
              },
              {
                say: 'What time is it?',
                back: 'Time to work! Take this bag.',
                mood: 'calm',
                why: 'You want to know about Daisy: What time does she…?',
              },
            ],
          },
          {
            says: 'Twelve people live here. I know them all.',
            mood: 'happy',
            best: {
              say: 'Do you talk to them every day?',
              back: 'Every day. They never stop!',
              mood: 'happy',
            },
            others: [
              {
                say: 'Are you talk to them every day?',
                back: 'Am I talk? Do I talk? Yes!',
                mood: 'surprised',
                why: 'Talk takes do: Do you talk to them?',
              },
              {
                say: 'Only twelve? How boring!',
                back: 'Boring? Wait for house number seven.',
                mood: 'cross',
                why: 'Be nice, and ask a question.',
              },
            ],
          },
        ],
      },
      {
        kind: 'rule',
        title: 'Always, usually, never',
        text: 'Otto always sings on the boat. → Every day.\nHe usually sings badly. → Most days.\nHe sometimes forgets the words. → Some days.\nHe never stops. → Not one day.',
        task: 'Write about the island. Put the verb in the right form.',
        sentences: [
          'Otto always [gets] up at five. (get)',
          'Daisy usually [eats] his hat. (eat)',
          'The neighbours never [close] their doors. (close)',
          'Mrs Brook [cooks] soup every evening. (cook)',
          'We sometimes [see] dolphins. (see)',
        ],
      },
      {
        kind: 'sort',
        title: 'Your notes are wet',
        task: 'Your notes fell into the sea. Which sentences are about the morning, and which ones are about the evening?',
        groups: [
          {
            name: 'In the morning',
            items: [
              'He gets up with the goats.',
              'He puts the letters in his bag.',
              'He has breakfast on the boat.',
            ],
          },
          {
            name: 'In the evening',
            items: [
              'He takes off his wet boots.',
              'He looks at the light in house seven.',
              'He goes to bed at nine.',
            ],
          },
        ],
      },
      {
        kind: 'talk',
        title: 'House number seven',
        task: 'Every Monday there’s a pink letter for house number seven. There’s never a name on it. Knock on the door.',
        who: 'Mrs Brook',
        you: 'Reporter',
        turns: [
          {
            says: 'Good morning! Is it Monday? Have you got something pink?',
            mood: 'happy',
            best: {
              say: 'Yes, here you are. Who writes to you?',
              back: 'I don’t know! There’s never a name.',
              mood: 'surprised',
            },
            others: [
              {
                say: 'Yes. Who write to you?',
                back: 'Who writes, dear. I don’t know!',
                mood: 'surprised',
                why: 'Who writes? Like he writes, she writes.',
              },
              {
                say: 'No.',
                back: 'It’s in your hand, dear.',
                mood: 'cross',
                why: 'Give it to her: Here you are.',
              },
            ],
          },
          {
            says: 'He knows when I cook. He knows when I sing.',
            mood: 'surprised',
            best: {
              say: 'What does he write about?',
              back: 'The sea. The weather. My soup.',
              mood: 'happy',
            },
            others: [
              {
                say: 'What do he write about?',
                back: 'What does he… About the sea.',
                mood: 'calm',
                why: 'He, she, it: does.',
              },
              {
                say: 'Do you sing?',
                back: 'Every evening! With the window open.',
                mood: 'happy',
                why: 'Nice! But the letters are your story. Ask about them.',
              },
            ],
          },
          {
            says: 'And the letters always smell of goat.',
            mood: 'surprised',
            best: {
              say: 'Mrs Brook, who has got a goat?',
              back: 'Only the postman. …Oh! OH!',
              mood: 'surprised',
            },
            others: [
              {
                say: 'I don’t like goats.',
                back: 'That’s not the question, dear.',
                mood: 'cross',
                why: 'It’s a clue! Who has got a goat?',
              },
              {
                say: 'Do you have a goat?',
                back: 'No. Only one person has a goat with a name…',
                mood: 'worried',
                why: 'So close! Who has got one?',
              },
            ],
          },
        ],
      },
      {
        kind: 'listen',
        title: 'The pink letter',
        task: 'Mrs Brook opens the letter and reads it to you. Listen and write it down.',
        text: 'Every evening I see your light. Every evening I want to knock. Are you free on Sunday?',
      },
      {
        kind: 'quiz',
        title: 'The magazine is on the phone',
        task: 'The magazine wants to know if your story is true. Answer them.',
        questions: [
          {
            question: 'How many people live on the island?',
            right: 'Twelve.',
            wrong: ['Three hundred.', 'Seven.'],
          },
          {
            question: 'Who wakes Otto up in the morning?',
            right: 'Daisy, his goat.',
            wrong: ['Mrs Brook.', 'The sun.'],
          },
          {
            question: 'What does Otto do on Sundays?',
            right: 'He reads the postcards.',
            wrong: ['He sleeps all day.', 'He feeds the dolphins.'],
          },
          {
            question: 'Who writes the pink letters?',
            right: 'Otto does.',
            wrong: ['Daisy does.', 'Mrs Brook does.'],
          },
          {
            question: 'How does Mrs Brook find out?',
            right: 'The letters smell of goat.',
            wrong: ['There’s a name on the letter.', 'Otto tells her.'],
          },
        ],
      },
      {
        kind: 'wheel',
        title: 'And your day?',
        task: 'Otto puts down his bag. Now he wants to know about you. Spin the wheel and tell him.',
        questions: [
          'What time do you get up? And on Sundays?',
          'What do you usually have for breakfast?',
          'What do you never do in the morning?',
          'Who do you talk to every day?',
          'How often do you write a letter or a long message?',
          'What do you do before you go to sleep?',
          'Which day of the week do you like best? Why?',
          'What can you hear from your window?',
        ],
      },
      {
        kind: 'write',
        title: 'Does he knock?',
        task: 'Write your story for the magazine: one day in Otto’s life, from five in the morning to nine in the evening. And on Sunday: does he knock?',
        least: 40,
        most: 100,
        help: 'Always, usually, sometimes, never. And: he gets, he goes, he has.',
      },
    ],
  },
}
