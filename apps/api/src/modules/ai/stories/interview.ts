import type { Story } from './story'

export const interview: Story = {
  brief:
    'The student applies for something they badly want, at a place that is not quite normal. Two conversations: one with somebody who follows the rules, one with whoever really decides, who turns out to be the person nobody noticed. What wins is a true answer with an example.',
  plan: [
    {
      kind: 'scene',
      about: 'The waiting room: a strange place, and somebody who explains the strangest part.',
      core: true,
    },
    {
      kind: 'cards',
      about: 'Eight words the student will need in the next room, each in a sentence of its own.',
      core: true,
    },
    {
      kind: 'talk',
      about: 'The first conversation: the classic questions, asked by somebody a little absurd.',
      core: true,
    },
    { kind: 'rule', about: 'The grammar good answers are made of.', core: true },
    { kind: 'mistakes', about: 'Another candidate’s letter, one wrong word in each sentence.' },
    { kind: 'talk', about: 'The person who really decides, and wants the truth.', core: true },
    { kind: 'sort', about: 'Sentences about people, in two groups that matter here.' },
    { kind: 'listen', about: 'The voice message with the answer.' },
    {
      kind: 'wheel',
      about: 'The questions everybody is asked, for the student to answer about their own life.',
    },
    {
      kind: 'write',
      about: 'An email that says yes, thanks them, and asks two questions.',
      core: true,
    },
  ],
  example: {
    title: 'Wanted: a professional sleeper',
    description:
      'A bed company is looking for somebody who sleeps well and talks well. Two job interviews, one very soft test, and a lady with a cup of cocoa.',
    level: 'B1',
    tags: ['speaking', 'job interview', 'work', '-ing forms'],
    pages: [
      {
        kind: 'scene',
        title: 'The softest office in town',
        text: 'The building looks like a pillow. Inside, everybody is whispering. There are nineteen people in suits in the waiting room, and eleven of them are asleep.',
        lines: [
          'Receptionist: Shh. Welcome to Cloud Nine Beds. Are you here for the job?',
          'You: Yes. Is it true? You pay people to sleep?',
          'Receptionist: We pay people to sleep, and then to explain it. That’s the hard part.',
          'You: I’ve never had a problem with the first part.',
          'Receptionist: Good. Shoes off, please. Mr Down is waiting.',
        ],
        tip: {
          title: 'Say it with an example',
          text: 'Don’t say “I’m reliable”. Say what you did, when, and how it ended. One small true story is worth ten big words.',
        },
      },
      {
        kind: 'cards',
        title: 'Eight words and a brochure',
        task: 'You have five minutes and the company brochure. You’ll need these words in the next room.',
        cards: [
          {
            word: 'a strength',
            meaning: 'something you’re good at',
            example: 'My biggest strength is listening.',
          },
          {
            word: 'a weakness',
            meaning: 'something you’re not so good at yet',
            example: 'My weakness is chocolate.',
          },
          {
            word: 'experience',
            meaning: 'what you’ve done before',
            example: 'She has three years’ experience with pillows.',
          },
          {
            word: 'reliable',
            meaning: 'people can count on you',
            example: 'He’s reliable. He has never been late.',
          },
          {
            word: 'to deal with',
            meaning: 'to do something about a problem',
            example: 'How do you deal with noisy neighbours?',
          },
          {
            word: 'a salary',
            meaning: 'the money you get every month',
            example: 'The salary is small, but the bed is free.',
          },
          {
            word: 'full-time',
            meaning: 'about forty hours a week',
            example: 'He sleeps full-time.',
          },
          {
            word: 'to hire',
            meaning: 'to give somebody a job',
            example: 'They hired her in her pyjamas.',
          },
        ],
      },
      {
        kind: 'talk',
        title: 'Mr Down has a few questions',
        task: 'Mr Down is lying on his desk with his eyes closed. It’s an interview. Answer as if he were awake.',
        who: 'Mr Down',
        you: 'Candidate',
        turns: [
          {
            says: 'Do lie down. So: why would you like to work for us?',
            mood: 'calm',
            best: {
              say: 'I’m interested in sleep, and I enjoy explaining things.',
              back: 'Both! Do you know how rare that is?',
              mood: 'happy',
            },
            others: [
              {
                say: 'Because I’m tired.',
                back: 'So is everybody else out there.',
                mood: 'cross',
                why: 'True, but say what you can give them.',
              },
              {
                say: 'I’m interested in work here.',
                back: 'In work? Or in working?',
                mood: 'surprised',
                why: 'Interested in + -ing: I’m interested in working here.',
              },
            ],
          },
          {
            says: 'What are you really good at?',
            mood: 'calm',
            best: {
              say: 'I’m good at noticing small things. Your clock is three minutes slow.',
              back: 'Goodness! It is. For how long?',
              mood: 'surprised',
            },
            others: [
              {
                say: 'I’m good in everything.',
                back: 'Even in prepositions?',
                mood: 'surprised',
                why: 'Good at. And one real thing beats everything.',
              },
              {
                say: 'I’m good at sleep.',
                back: 'At sleeping, I hope.',
                mood: 'calm',
                why: 'After good at the verb takes -ing: good at sleeping.',
              },
            ],
          },
          {
            says: 'Tell me about a difficult night.',
            mood: 'worried',
            best: {
              say: 'My neighbour bought a drum. I talked to him, and now he plays at noon.',
              back: 'You solved it with words. Wonderful!',
              mood: 'happy',
            },
            others: [
              {
                say: 'I can’t think of one.',
                back: 'Then what have you been doing all your life?',
                mood: 'calm',
                why: 'Have one story ready: the problem, what you did, how it ended.',
              },
              {
                say: 'My neighbour is terrible.',
                back: 'Hm. And what does he say about you?',
                mood: 'cross',
                why: 'Don’t complain. Tell him what you did about it.',
              },
            ],
          },
          {
            says: 'And your biggest weakness?',
            mood: 'calm',
            best: {
              say: 'I used to be late a lot. Now I have three alarm clocks.',
              back: 'Three! Keep them away from my beds, please.',
              mood: 'happy',
            },
            others: [
              {
                say: 'I haven’t got one.',
                back: 'Everybody says that. Then they snore.',
                mood: 'cross',
                why: 'Nobody believes it. Name a small one, and what you do about it.',
              },
              {
                say: 'Mondays.',
                back: 'Mine too. But that isn’t an answer.',
                mood: 'happy',
                why: 'A joke is fine. Then give him a real example.',
              },
            ],
          },
        ],
      },
      {
        kind: 'rule',
        title: 'Good at sleeping, happy to talk',
        text: 'I’m good at listening. → good at, interested in, tired of: + -ing\nI enjoy working at night. → enjoy, don’t mind, can’t stand: + -ing\nI’d like to learn more. → would like, want, hope: + to',
        task: 'Mr Down’s secretary typed your answers, but the verbs fell asleep. Wake them up.',
        sentences: [
          'I’m interested in [learning] about beds. (learn)',
          'I don’t mind [working] at weekends. (work)',
          'I’d like [to start] on Monday. (start)',
          'I’m tired of [counting] sheep. (count)',
          'I hope [to hear] from you soon. (hear)',
        ],
      },
      {
        kind: 'mistakes',
        title: 'The letter on the next bed',
        task: 'Another candidate left a letter on the next bed. There’s one wrong word in every sentence. Find it, and feel a little better.',
        sentences: [
          {
            right: 'I am very interested in working with pillows.',
            word: 'working',
            mistake: 'work',
          },
          { right: 'I am good at falling asleep in buses.', word: 'at', mistake: 'on' },
          { right: 'I have been awake for three days.', word: 'for', mistake: 'since' },
          { right: 'I really enjoy meeting new blankets.', word: 'meeting', mistake: 'meet' },
          { right: 'My last boss was very happy with me.', word: 'was', mistake: 'were' },
          { right: 'I look forward to hearing from you.', word: 'hearing', mistake: 'hear' },
        ],
      },
      {
        kind: 'talk',
        title: 'The lady with the cocoa',
        task: 'You slept for two hours. When you open your eyes, an old lady with a cup of cocoa is sitting on your bed. She was in the waiting room all morning. She owns the company.',
        who: 'Mrs Nightingale',
        you: 'Candidate',
        turns: [
          {
            says: 'Good morning. You talk in your sleep. Did you know that?',
            mood: 'calm',
            best: {
              say: 'Oh no, I’m sorry! What did I say?',
              back: '“This pillow is too warm.” Three times.',
              mood: 'happy',
            },
            others: [
              {
                say: 'No, I don’t.',
                back: 'You were arguing in your sleep, too.',
                mood: 'cross',
                why: 'Don’t argue. Be curious: What did I say?',
              },
              {
                say: 'Who are you?',
                back: 'The person who pays for the pillows.',
                mood: 'surprised',
                why: 'Softer: I’m sorry, have we met?',
              },
            ],
          },
          {
            says: 'It’s our most expensive pillow. What’s wrong with it?',
            mood: 'worried',
            best: {
              say: 'It’s perfect for an hour. Then it gets too warm.',
              back: 'An hour! My engineers needed a year to find that out.',
              mood: 'surprised',
            },
            others: [
              {
                say: 'Nothing. It’s perfect!',
                back: 'Then why did you throw it at Mr Down?',
                mood: 'cross',
                why: 'She wants the truth. That’s the whole job.',
              },
              {
                say: 'It’s terrible.',
                back: 'I can’t repair “terrible”.',
                mood: 'calm',
                why: 'Say what is wrong, and when: It gets too warm after an hour.',
              },
            ],
          },
          {
            says: 'One last question. Why you, and not the nineteen others?',
            mood: 'calm',
            best: {
              say: 'I can sleep anywhere, and I can tell you why I couldn’t.',
              back: 'That’s the first honest answer today.',
              mood: 'happy',
            },
            others: [
              {
                say: 'Because I’m the best.',
                back: 'All nineteen said that. Some of them in their sleep.',
                mood: 'calm',
                why: 'Say something only you can say.',
              },
              {
                say: 'I need the money.',
                back: 'So does the cat. She works here too.',
                mood: 'happy',
                why: 'Honest! But talk about what they get, not only about what you need.',
              },
            ],
          },
          {
            says: 'When can you start?',
            mood: 'happy',
            best: {
              say: 'On Monday. May I ask what the salary is?',
              back: 'Good. People who ask are awake.',
              mood: 'happy',
            },
            others: [
              {
                say: 'Now!',
                back: 'You’re in your socks, dear.',
                mood: 'surprised',
                why: 'Lovely energy. Name a day, and ask a question of your own.',
              },
              {
                say: 'How much?',
                back: 'How much what?',
                mood: 'worried',
                why: 'May I ask what the salary is? Polite, and nobody has to guess.',
              },
            ],
          },
        ],
      },
      {
        kind: 'sort',
        title: 'Two lists on a napkin',
        task: 'Mrs Nightingale is writing two lists on a napkin. Where does each sentence go?',
        groups: [
          {
            name: 'Strengths',
            items: [
              'She never gives up.',
              'He’s good at explaining things.',
              'I always finish what I start.',
            ],
          },
          {
            name: 'Weaknesses',
            items: [
              'I find it hard to say no.',
              'He forgets people’s names.',
              'She gets nervous on the phone.',
            ],
          },
        ],
      },
      {
        kind: 'listen',
        title: 'One missed call',
        task: 'You were in the shower. There’s a voice message on your phone. Listen and write it down.',
        text: 'Good evening, this is Cloud Nine. You’ve got the job! Please bring your own pyjamas on Monday.',
      },
      {
        kind: 'wheel',
        title: 'Mr Down is asleep. Go on!',
        task: 'Mr Down fell asleep in the middle of a sentence. His questions are on the wheel. Answer them about yourself, with examples.',
        questions: [
          'What are you good at? Give one example.',
          'What was your first job, or what would you like it to be?',
          'Tell me about a problem you solved.',
          'What do you do when you’re nervous?',
          'What can’t you stand at work or at school?',
          'What would you like to learn this year?',
          'What do your friends say about you?',
          'What’s your dream job? What do you do there all day?',
        ],
      },
      {
        kind: 'write',
        title: 'Dear Mrs Nightingale',
        task: 'You’ve slept on it, and the answer is yes. Write her an email: thank her, say when you can start, and ask two questions about the job.',
        least: 60,
        most: 140,
        help: 'Dear… Thank you for… I’m looking forward to + -ing. And two real questions.',
      },
    ],
  },
}
