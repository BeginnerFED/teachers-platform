import type { Story } from './story'

export const mystery: Story = {
  brief:
    'Something is gone, broken or not what it seems, and the student is the detective. Everybody who was there has an answer; one of the answers does not fit. The person who did it is the one nobody would think of, and the reason is funny or kind.',
  plan: [
    { kind: 'scene', about: 'What has happened, where, and who is upset about it.', core: true },
    {
      kind: 'match',
      about: 'Six words the detective needs, each with a plain explanation.',
      core: true,
    },
    {
      kind: 'talk',
      about: 'The first witness: upset, honest, and with a clue they do not notice.',
      core: true,
    },
    { kind: 'rule', about: 'The grammar the questions and answers are made of.', core: true },
    {
      kind: 'mistakes',
      about:
        'A nervous witness wrote down what they saw. One wrong word in each sentence, and one more clue.',
    },
    {
      kind: 'talk',
      about: 'Whoever did it: charming, and says one thing they cannot know.',
      core: true,
    },
    { kind: 'sort', about: 'The clues: which way does each of them point?' },
    { kind: 'quiz', about: 'The whole case in five questions, answered from the pages before.' },
    {
      kind: 'wheel',
      about: 'Now the detective answers: questions about the student’s own life around the topic.',
    },
    {
      kind: 'write',
      about: 'The report: who did it, how it came out, and what happened then.',
      core: true,
    },
  ],
  example: {
    title: 'Who ate the wedding cake?',
    description:
      'Five floors of chocolate, an open kitchen door, and a bride who arrives in an hour. Question the cook, the waiter and the nicest lady at the party.',
    level: 'B1',
    tags: ['speaking', 'past continuous', 'past simple', 'story'],
    pages: [
      {
        kind: 'scene',
        title: 'A plate, some crumbs, no cake',
        text: 'The wedding party starts at seven. At six you open the kitchen door of the Olive Tree restaurant. There’s a silver plate on the table, and a few crumbs on the plate. That’s all.',
        lines: [
          'Chef Bruno: It was here! Five floors! Chocolate! I was working on it all night!',
          'You: When did you see it last?',
          'Chef Bruno: At five. I went out for strawberries. I came back, and… look!',
          'You: Nobody leaves this restaurant.',
          'Chef Bruno: Who are you?',
          'You: The detective. And I’ve only just arrived.',
        ],
        tip: {
          title: 'How to ask',
          text: 'First the big question: What were you doing at five o’clock? Then the small ones: Who with? What did you hear? People who aren’t telling the truth don’t like small questions.',
        },
      },
      {
        kind: 'match',
        title: 'Words for a detective',
        task: 'Learn them before you talk to anybody. A detective who says “the thing on the plate” isn’t a good detective.',
        pairs: [
          ['crumbs', 'very small pieces of cake or bread'],
          ['a witness', 'somebody who saw what happened'],
          ['an alibi', 'where you say you were at the time'],
          ['a clue', 'something that helps you find the answer'],
          ['to lie', 'to say something that isn’t true'],
          ['guilty', 'yes, it was you'],
        ],
      },
      {
        kind: 'talk',
        title: 'The cook who cried',
        task: 'Chef Bruno is sitting on a box of tomatoes. Be gentle, but find out what he knows.',
        who: 'Chef Bruno',
        you: 'Detective',
        turns: [
          {
            says: 'Five floors, detective! And a little sugar bride on the top!',
            mood: 'worried',
            best: {
              say: 'I’m sorry, Chef. What were you doing at five o’clock?',
              back: 'I was looking for my shoes. I wanted to go out for strawberries.',
              mood: 'calm',
            },
            others: [
              {
                say: 'What you were doing at five o’clock?',
                back: 'Excuse me? Is that a question?',
                mood: 'surprised',
                why: 'In a question the verb comes first: What were you doing?',
              },
              {
                say: 'Did you eat it?',
                back: 'Me? My own cake?!',
                mood: 'cross',
                why: 'Too fast. Ask what he was doing, and let him talk.',
              },
            ],
          },
          {
            says: 'I was only gone for twenty minutes. The kitchen was empty.',
            mood: 'calm',
            best: {
              say: 'Did you lock the door?',
              back: 'Of course! …No. The cat was sleeping in front of it.',
              mood: 'surprised',
            },
            others: [
              {
                say: 'Did you locked the door?',
                back: 'Did I… what?',
                mood: 'worried',
                why: 'After did, the verb doesn’t change: Did you lock?',
              },
              {
                say: 'Twenty minutes for strawberries?',
                back: 'They were very good strawberries!',
                mood: 'cross',
                why: 'He’s on your side. Ask about the door.',
              },
            ],
          },
          {
            says: 'When I came back, I heard something. Somebody was singing.',
            mood: 'surprised',
            best: {
              say: 'Singing? What were they singing?',
              back: 'The wedding march. With a full mouth.',
              mood: 'surprised',
            },
            others: [
              {
                say: 'Do you like singing?',
                back: 'I like cake! I liked cake.',
                mood: 'worried',
                why: 'That was a clue. Stay with it.',
              },
              {
                say: 'I don’t believe you.',
                back: 'Then find it yourself!',
                mood: 'cross',
                why: 'Don’t close the door. Ask one more question.',
              },
            ],
          },
          {
            says: 'Will you find it? The bride is coming at seven!',
            mood: 'worried',
            best: {
              say: 'I’ll find the person. The cake, I’m afraid, is gone.',
              back: 'Then I’m going to bake another one. Fast!',
              mood: 'happy',
            },
            others: [
              {
                say: 'Don’t worry, it’s only a cake.',
                back: 'ONLY a cake?!',
                mood: 'cross',
                why: 'Not to him. Say what you’re going to do.',
              },
              {
                say: 'I find it tomorrow.',
                back: 'Tomorrow they’ll be married!',
                mood: 'worried',
                why: 'A promise takes will: I’ll find it. And today, please.',
              },
            ],
          },
        ],
      },
      {
        kind: 'rule',
        title: 'In the middle of it, or finished?',
        text: 'I was cooking at five. → I was in the middle of it.\nI cooked some soup. → It’s finished. You can eat it.\nI was cooking when the phone rang. → The long action, and the short one that broke in.',
        task: 'Coffee on your notebook! Write the missing verbs again.',
        sentences: [
          'At five o’clock the waiter [was carrying] chairs into the garden. (carry)',
          'The musicians [were playing] near the kitchen window. (play)',
          'Somebody [took] a big spoon from the table. (take)',
          'The cat [was sleeping] when the door opened. (sleep)',
          'I was looking at the crumbs when I [saw] a flower on the floor. (see)',
        ],
      },
      {
        kind: 'mistakes',
        title: 'What the waiter saw',
        task: 'The waiter wrote everything down. He was very nervous, so there’s one wrong word in every sentence. Find it.',
        sentences: [
          { right: 'I was in the garden at five o’clock.', word: 'was', mistake: 'were' },
          { right: 'I was carrying chairs with my brother.', word: 'carrying', mistake: 'carry' },
          { right: 'Then we heard a noise in the kitchen.', word: 'heard', mistake: 'heared' },
          { right: 'I looked through the window and saw a hat.', word: 'saw', mistake: 'see' },
          {
            right: 'It was a big hat with three flowers on it.',
            word: 'flowers',
            mistake: 'flower',
          },
          { right: 'I didn’t tell anybody about it.', word: 'tell', mistake: 'told' },
        ],
      },
      {
        kind: 'talk',
        title: 'The lady in the flower hat',
        task: 'There are three flowers on her hat. No: two. You have one of them in your pocket. Sit down next to her.',
        who: 'Grandma Rosa in a hat',
        you: 'Detective',
        turns: [
          {
            says: 'Good evening, dear. Are you the detective? Would you like a mint?',
            mood: 'happy',
            best: {
              say: 'No, thank you. What were you doing at half past five?',
              back: 'Me? I was sleeping in the garden, like a baby.',
              mood: 'calm',
            },
            others: [
              {
                say: 'Yes, please! What a nice lady!',
                back: 'Here you are. Nobody ever asks nice ladies questions.',
                mood: 'happy',
                why: 'Careful! She’s changing the subject.',
              },
              {
                say: 'Where did you was at half past five?',
                back: 'Where was I? In the garden, dear.',
                mood: 'surprised',
                why: 'No did with be: Where were you?',
              },
            ],
          },
          {
            says: 'It was so peaceful. The musicians were playing for me.',
            mood: 'calm',
            best: {
              say: 'What were they playing?',
              back: 'The wedding march. I was singing along. In my sleep.',
              mood: 'worried',
            },
            others: [
              {
                say: 'I like music too.',
                back: 'Wonderful! Goodbye, dear.',
                mood: 'happy',
                why: 'Ask for the detail: What were they playing?',
              },
              {
                say: 'You’re lying!',
                back: 'I’m eighty-three!',
                mood: 'cross',
                why: 'Too early. Collect one more clue first.',
              },
            ],
          },
          {
            says: 'In any case, I never eat chocolate.',
            mood: 'calm',
            best: {
              say: 'I didn’t say it was a chocolate cake.',
              back: 'Oh. Didn’t you?',
              mood: 'surprised',
            },
            others: [
              {
                say: 'Really? I love chocolate!',
                back: 'So do I! I mean… so does my sister.',
                mood: 'worried',
                why: 'Did you hear that? Nobody told her what kind of cake it was.',
              },
              {
                say: 'What do you eat?',
                back: 'Cheese. Only cheese.',
                mood: 'calm',
                why: 'Stop her at the word “chocolate”. Who told her?',
              },
            ],
          },
          {
            says: 'All right, all right. It was only one little piece.',
            mood: 'worried',
            best: {
              say: 'The cake had five floors.',
              back: 'I was hungry! They were in that church for two hours!',
              mood: 'surprised',
            },
            others: [
              {
                say: 'How much pieces did you eat?',
                back: 'How many, dear. Forty.',
                mood: 'calm',
                why: 'You can count pieces: How many?',
              },
              {
                say: 'One piece isn’t a problem.',
                back: 'You’re very sweet. Like the second floor.',
                mood: 'happy',
                why: 'One piece? Think of the plate.',
              },
            ],
          },
        ],
      },
      {
        kind: 'sort',
        title: 'Two columns',
        task: 'Open your notebook. Which sentences say it was Grandma Rosa, and which ones say it wasn’t?',
        groups: [
          {
            name: 'It was her',
            items: [
              'She knew it was a chocolate cake.',
              'There was a flower on the kitchen floor.',
              'Somebody was singing the wedding march.',
            ],
          },
          {
            name: 'It wasn’t her',
            items: [
              'She says she was sleeping.',
              'She says she only eats cheese.',
              'She’s eighty-three and very nice.',
            ],
          },
        ],
      },
      {
        kind: 'quiz',
        title: 'The bride’s car is here',
        task: 'The bride’s father wants the whole story, and he wants it now.',
        questions: [
          {
            question: 'What was Chef Bruno doing at five o’clock?',
            right: 'He was looking for his shoes.',
            wrong: ['He was eating the cake.', 'He was sleeping in the garden.'],
          },
          {
            question: 'What did he hear when he came back?',
            right: 'Somebody was singing.',
            wrong: ['The phone was ringing.', 'The cat was crying.'],
          },
          {
            question: 'What did the waiter see through the window?',
            right: 'A hat with flowers on it.',
            wrong: ['A man with a knife.', 'A very fat cat.'],
          },
          {
            question: 'What did Grandma Rosa say that she couldn’t know?',
            right: 'That the cake was chocolate.',
            wrong: ['That the musicians were playing.', 'That the bride was late.'],
          },
          {
            question: 'So what do you tell the bride?',
            right: 'Your grandmother says it was delicious.',
            wrong: ['There was never a cake.', 'You ate it this morning.'],
          },
        ],
      },
      {
        kind: 'wheel',
        title: 'Now you’re the witness',
        task: 'Every good detective has to answer some questions too. Spin the wheel.',
        questions: [
          'What were you doing at this time yesterday?',
          'What were you doing when you last heard some really good news?',
          'What did you eat in secret when you were a child?',
          'Tell me about the best cake of your life.',
          'When did you last lose something? Where was it?',
          'Is there somebody like Grandma Rosa in your family?',
          'What’s the best party you’ve ever been to? What happened?',
          'What were you doing the last time you laughed out loud?',
        ],
      },
      {
        kind: 'write',
        title: 'Case closed',
        task: 'Write your report. Who ate the cake, and how did you find out? What are the guests eating now?',
        least: 60,
        most: 150,
        help: 'Use both pasts: Grandma Rosa was singing when the chef came back…',
      },
    ],
  },
}
