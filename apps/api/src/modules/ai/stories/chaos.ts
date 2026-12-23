import type { Story } from './story'

export const chaos: Story = {
  brief:
    'The student has to be somewhere at a certain time, and everything goes wrong, one thing after another, each because of the last. Strangers help, if they are asked well. The thing that seemed the worst luck is what saves the day.',
  plan: [
    {
      kind: 'scene',
      about: 'The moment the student notices it has all gone wrong, and how much time is left.',
      core: true,
    },
    { kind: 'memory', about: 'Six words for getting out of this.', core: true },
    {
      kind: 'talk',
      about: 'The first helper: kind, slow, with bad news in every sentence.',
      core: true,
    },
    { kind: 'rule', about: 'The grammar this story runs on.', core: true },
    { kind: 'quiz', about: 'Somebody official with five questions, and no time.' },
    { kind: 'talk', about: 'A mix-up with a stranger, which turns out to be luck.', core: true },
    {
      kind: 'order',
      about: 'The student has made it. A short conversation with somebody who cannot believe it.',
    },
    { kind: 'build', about: 'One sentence home that says it all.' },
    {
      kind: 'wheel',
      about: 'Time to breathe: questions about the student’s own life around the topic.',
    },
    {
      kind: 'write',
      about: 'The whole story, told to a friend who does not believe a word.',
      core: true,
    },
  ],
  example: {
    title: 'The wrong station',
    description:
      'Your train leaves in ninety minutes, from the station on the other side of the city. You have one taxi, somebody else’s suitcase and a lot to say.',
    level: 'A2',
    tags: ['speaking', 'travel', 'train', 'have to', 'story'],
    pages: [
      {
        kind: 'scene',
        title: 'Platform 14',
        text: 'It’s half past ten. Your train to Lisbon leaves at twelve. You have a coffee and a window seat, and life is good. You only have to find platform 14.',
        lines: [
          'You: Excuse me, where’s platform 14?',
          'Woman in uniform: Fourteen? We’ve only got six.',
          'You: But my ticket says platform 14. City Station.',
          'Woman in uniform: Oh, love. This is North Station.',
          'You: How far is City Station?',
          'Woman in uniform: Forty minutes. If you run, thirty-nine.',
        ],
        tip: {
          title: 'Be quick, be nice',
          text: 'People help you faster when they know what you need: I have to be there at half past eleven. And decide out loud: I’ll take it!',
        },
      },
      {
        kind: 'memory',
        title: 'Words that run',
        task: 'You’re running and thinking at the same time. Find the pairs before the taxi comes.',
        pairs: [
          ['to miss a train', 'to come too late for it'],
          ['luggage', 'bags and suitcases'],
          ['a queue', 'a line of people who wait'],
          ['to hurry', 'to move fast'],
          ['a platform', 'the place where you get on'],
          ['a passenger', 'somebody who travels'],
        ],
      },
      {
        kind: 'talk',
        title: 'The happiest driver in the city',
        task: 'There’s one taxi, and its driver has all the time in the world. You haven’t.',
        who: 'Taxi driver',
        you: 'Passenger',
        turns: [
          {
            says: 'Good morning! What a beautiful day! Where are we going?',
            mood: 'happy',
            best: {
              say: 'To City Station, please. I have to be there at half past eleven.',
              back: 'Half past eleven? Hold on to your hat!',
              mood: 'surprised',
            },
            others: [
              {
                say: 'To the station!',
                back: 'My friend, we are at the station.',
                mood: 'surprised',
                why: 'Which one? And when? I have to be there at…',
              },
              {
                say: 'I must to go to City Station.',
                back: 'Must to? Sit down. Breathe.',
                mood: 'worried',
                why: 'I must go, or I have to go. Never “must to”.',
              },
            ],
          },
          {
            says: 'One small thing. The bridge is closed today.',
            mood: 'worried',
            best: {
              say: 'Is there another way? I can’t miss this train.',
              back: 'There’s my secret way. Do you like markets?',
              mood: 'happy',
            },
            others: [
              {
                say: 'Why is it closed?',
                back: 'Somebody’s getting married on it. So romantic!',
                mood: 'happy',
                why: 'Interesting, but the clock is ticking. Ask for another way.',
              },
              {
                say: 'That’s your problem.',
                back: 'No, my friend. I’m not going to Lisbon.',
                mood: 'cross',
                why: 'It’s your train. Ask for help.',
              },
            ],
          },
          {
            says: 'Oh. The street is full of chickens. We can’t drive any more.',
            mood: 'worried',
            best: {
              say: 'Then I’ll walk. How far is it?',
              back: 'Ten minutes. Eight, with a chicken behind you.',
              mood: 'happy',
            },
            others: [
              {
                say: 'I walk.',
                back: 'You walk? Every day? Or now?',
                mood: 'surprised',
                why: 'You’re deciding it now: I’ll walk.',
              },
              {
                say: 'I don’t like chickens.',
                back: 'They don’t like you either. So?',
                mood: 'calm',
                why: 'Say what you’re going to do.',
              },
            ],
          },
          {
            says: 'That’s twelve euros. Have you got everything?',
            mood: 'calm',
            best: {
              say: 'Here’s fifteen. Keep the change, and thank you!',
              back: 'Good luck! And this is your suitcase, I think.',
              mood: 'happy',
            },
            others: [
              {
                say: 'Twelve euros? For this?',
                back: 'The chickens were free!',
                mood: 'cross',
                why: 'He helped you. Pay, say thank you, run.',
              },
              {
                say: 'Yes, I have to.',
                back: 'You have to what?',
                mood: 'surprised',
                why: 'Have you got…? – Yes, I have. “Have to” is for things you must do.',
              },
            ],
          },
        ],
      },
      {
        kind: 'rule',
        title: 'Have to, can’t, I’ll',
        text: 'I have to show my ticket. → There’s no other way.\nI don’t have to pay for water. → It’s free. I can, but it isn’t necessary.\nI can’t stop now. → It isn’t possible.\nI’ll run! → I’ve just decided it.',
        task: 'You’re writing to your friend in Lisbon while you’re running. Some words fell out of the phone: have to, don’t have to, can’t, will.',
        sentences: [
          'Sorry, I [can’t] talk now. I’m running.',
          'I [have to] be on the platform in ten minutes.',
          'You [don’t have to] cook. I’ve got a sandwich.',
          'Don’t worry, I [will] call you from the train.',
          'The suitcase is so heavy! I [can’t] run any faster.',
        ],
      },
      {
        kind: 'quiz',
        title: 'The man in the cap',
        task: 'Six minutes to go, and a man in a cap wants to look at your suitcase. He isn’t in a hurry. Answer him, quickly and nicely.',
        questions: [
          {
            question: 'Is this your suitcase?',
            right: 'Yes, it is. I think.',
            wrong: ['Yes, I am.', 'Yes, it has.'],
          },
          {
            question: 'Have you got any food in it?',
            right: 'No, I haven’t. Only clothes.',
            wrong: ['No, I’m not hungry.', 'No, it doesn’t.'],
          },
          {
            question: 'I’m sorry, but I have to look inside.',
            right: 'Of course. One moment.',
            wrong: ['No, thanks, I’m fine.', 'You too!'],
          },
          {
            question: 'Can you open the suitcase, please?',
            right: 'Sure. Oh. That’s not my jumper.',
            wrong: ['Yes, you can.', 'I can, but I have to run.'],
          },
          {
            question: 'And why are there forty yellow ducks in it?',
            right: 'I’m afraid this isn’t my suitcase.',
            wrong: ['I’ll have the duck, please.', 'Because they can’t fly.'],
          },
        ],
      },
      {
        kind: 'talk',
        title: 'Forty yellow ducks',
        task: 'Somebody else’s suitcase, full of rubber ducks. And there’s a man running towards you, waving a very ugly jumper.',
        who: 'Mr Quill',
        you: 'Passenger',
        turns: [
          {
            says: 'Stop! My ducks! That’s my suitcase!',
            mood: 'cross',
            best: {
              say: 'I’m so sorry! It looks exactly like mine.',
              back: 'It does, doesn’t it? Are they all right?',
              mood: 'worried',
            },
            others: [
              {
                say: 'No, it’s mine.',
                back: 'Really? And what are their names?',
                mood: 'cross',
                why: 'Forty ducks say it isn’t. Say sorry first.',
              },
              {
                say: 'Sorry, I took you suitcase.',
                back: 'My suitcase. MY suitcase!',
                mood: 'worried',
                why: 'It belongs to him: your suitcase.',
              },
            ],
          },
          {
            says: 'I have to give a talk in Lisbon today. About ducks!',
            mood: 'worried',
            best: {
              say: 'Don’t worry, they’re all here. Would you like to count them?',
              back: 'Thirty-eight, thirty-nine, forty! You’re a good person.',
              mood: 'happy',
            },
            others: [
              {
                say: 'A talk about ducks? How boring.',
                back: 'A million people watch my videos!',
                mood: 'cross',
                why: 'Be nice. He has your suitcase.',
              },
              {
                say: 'Ducks can swim.',
                back: 'Not to Lisbon.',
                mood: 'calm',
                why: 'True. But he needs help, not a fact.',
              },
            ],
          },
          {
            says: 'And I’ve got a suitcase with… well, with this jumper.',
            mood: 'surprised',
            best: {
              say: 'That’s mine! My grandmother made it.',
              back: 'Ah. Then it’s a beautiful jumper.',
              mood: 'happy',
            },
            others: [
              {
                say: 'That’s my!',
                back: 'Your what?',
                mood: 'surprised',
                why: 'That’s mine. Or: That’s my jumper.',
              },
              {
                say: 'I’ve never seen it before.',
                back: 'You’re wearing it in this photo.',
                mood: 'cross',
                why: 'You need your suitcase more than you need to look cool.',
              },
            ],
          },
          {
            says: 'They’re closing the doors! What are we going to do?',
            mood: 'worried',
            best: {
              say: 'We’ll run! You take the ducks, I’ll take the jumper.',
              back: 'This is the best day of my life. Run!',
              mood: 'happy',
            },
            others: [
              {
                say: 'We run.',
                back: 'When? On Mondays?',
                mood: 'surprised',
                why: 'You’re deciding now: We’ll run!',
              },
              {
                say: 'Let’s sit down and think.',
                back: 'We can sit down on the train!',
                mood: 'cross',
                why: 'There’s no time. Say who does what.',
              },
            ],
          },
        ],
      },
      {
        kind: 'order',
        title: 'A table by the window',
        task: 'You did it. You’re sitting in the restaurant car, and there’s a feather in your hair. Put the conversation in order.',
        lines: [
          'Waiter: Welcome on board. Would you like something to drink?',
          'You: Water, please. A lot of water.',
          'Waiter: Did you have to run?',
          'You: Yes. Through a market, with forty ducks.',
          'Waiter: Real ducks?',
          'You: No, rubber ones. But the chicken was real.',
          'Waiter: Then you don’t have to pay for the water.',
          'You: Thank you. Please wake me up in Lisbon.',
        ],
      },
      {
        kind: 'build',
        title: 'One message home',
        task: 'The train is in Lisbon. Send home one sentence that says it all.',
        sentence: 'I had to run but I didn’t miss my train.',
        extra: ['must', 'missed'],
      },
      {
        kind: 'wheel',
        title: 'The man with the ducks wants to talk',
        task: 'He’s sitting next to you, of course. Spin the wheel and tell him.',
        questions: [
          'What do you always forget when you travel?',
          'Have you ever missed a bus, a train or a plane? What happened?',
          'What do you have to do before every trip?',
          'What can’t you travel without?',
          'Who would you like to sit next to on a long journey?',
          'What’s the strangest thing in your bag right now?',
          'Tell me about a day when everything went wrong.',
          'Where will you go next, and who will you take with you?',
        ],
      },
      {
        kind: 'write',
        title: 'You won’t believe this',
        task: 'Your friend in Lisbon doesn’t believe you. Write the whole story in a message: the wrong station, the taxi, the chickens and the ducks.',
        least: 50,
        most: 130,
        help: 'First… Then… After that… In the end… And say what you had to do.',
      },
    ],
  },
}
