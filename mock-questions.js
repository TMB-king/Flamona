/* Flamona · Speaking Mock — real IELTS-style question bank.
   One full set = Part 1 (2 topics), Part 2 (cue card), Part 3 (discussion).
   A random set is picked for every mock and injected into the examiner prompt. */
window.VW_MOCK_SETS = [
  {
    id: 'hometown-photo',
    part1: [
      { topic: 'Hometown', questions: [
        'Where is your hometown?',
        'What do you like most about your hometown?',
        'Has your hometown changed much in recent years?',
        'Would you like to live there in the future?' ] },
      { topic: 'Photographs', questions: [
        'Do you like taking photos?',
        'Do you prefer taking photos of people or of places?',
        'Do you ever print your photos?',
        'How do you keep your photos organised?' ] }
    ],
    part2: {
      title: 'Describe a person who has influenced you',
      card: 'Describe a person who has had a big influence on you. You should say: who this person is; how you know them; what they have done that influenced you; and explain why their influence on you was so strong.'
    },
    part3: [
      'What kinds of people influence young people most in your country?',
      'Do you think celebrities are good role models?',
      'Is it better to be influenced by people we know personally or by famous people?',
      'How has social media changed who influences us?'
    ]
  },
  {
    id: 'work-weather',
    part1: [
      { topic: 'Work or study', questions: [
        'Do you work or are you a student?',
        'Why did you choose this job or subject?',
        'What is the most difficult part of it?',
        'What do you plan to do in the next five years?' ] },
      { topic: 'Weather', questions: [
        'What is the weather usually like where you live?',
        'Do you prefer hot or cold weather?',
        'Does the weather ever affect your mood?',
        'Has the weather in your country changed over the years?' ] }
    ],
    part2: {
      title: 'Describe a skill you would like to learn',
      card: 'Describe a skill you would like to learn. You should say: what the skill is; why you want to learn it; how you would learn it; and explain how this skill would help you in the future.'
    },
    part3: [
      'What skills are most important for young people today?',
      'Is it better to learn skills at school or through experience?',
      'Do you think adults find it harder to learn new skills than children?',
      'How has technology changed the way people learn new skills?'
    ]
  },
  {
    id: 'food-books',
    part1: [
      { topic: 'Food', questions: [
        'What kind of food do you like most?',
        'Do you prefer eating at home or eating out?',
        'Who does the cooking in your family?',
        'Did you eat different food when you were a child?' ] },
      { topic: 'Books and reading', questions: [
        'Do you enjoy reading?',
        'What kind of books do you usually read?',
        'Do you prefer paper books or e-books?',
        'Did anyone read to you when you were a child?' ] }
    ],
    part2: {
      title: 'Describe a memorable meal',
      card: 'Describe a meal you really enjoyed. You should say: where you had it; who you were with; what you ate; and explain why this meal was so memorable.'
    },
    part3: [
      'How have eating habits in your country changed in recent decades?',
      'Do you think fast food will replace traditional food?',
      'Why do people enjoy eating together on special occasions?',
      'Should governments do more to encourage healthy eating?'
    ]
  },
  {
    id: 'travel-friends',
    part1: [
      { topic: 'Travelling', questions: [
        'Do you enjoy travelling?',
        'What is the best place you have ever visited?',
        'Do you prefer travelling alone or with other people?',
        'Would you like to visit a foreign country in the future?' ] },
      { topic: 'Friends', questions: [
        'How often do you meet your friends?',
        'What do you usually do together?',
        'Do you prefer to have many friends or a few close ones?',
        'Are your friends mostly from school, work or somewhere else?' ] }
    ],
    part2: {
      title: 'Describe a place you would like to visit',
      card: 'Describe a place you would like to visit in the future. You should say: where it is; how you first heard about it; what you would do there; and explain why you want to visit this place.'
    },
    part3: [
      'Why do you think people enjoy travelling to other countries?',
      'What are the advantages and disadvantages of tourism for a country?',
      'Do people learn anything real about a culture from a short visit?',
      'How do you think travel will change in the next twenty years?'
    ]
  },
  {
    id: 'tech-sport',
    part1: [
      { topic: 'Mobile phones', questions: [
        'How much time do you spend on your phone every day?',
        'What do you mainly use your phone for?',
        'Could you live without your phone for a week?',
        'What was your first mobile phone like?' ] },
      { topic: 'Sport and exercise', questions: [
        'Do you do any sport or exercise?',
        'Did you play any sports when you were a child?',
        'Do you prefer watching sport or playing it?',
        'Is sport popular in your country?' ] }
    ],
    part2: {
      title: 'Describe a piece of technology you find useful',
      card: 'Describe a piece of technology that you find very useful. You should say: what it is; how long you have used it; what you use it for; and explain why it is so useful to you.'
    },
    part3: [
      'How has technology changed people’s daily lives in your country?',
      'Do you think people rely on technology too much?',
      'What problems can too much screen time cause?',
      'Will machines replace many human jobs in the future?'
    ]
  },
  {
    id: 'music-shopping',
    part1: [
      { topic: 'Music', questions: [
        'What kind of music do you listen to?',
        'When do you usually listen to music?',
        'Have your music tastes changed since you were young?',
        'Have you ever been to a live concert?' ] },
      { topic: 'Shopping', questions: [
        'Do you enjoy shopping?',
        'Do you prefer shopping online or in real shops?',
        'Who usually does the shopping in your home?',
        'Have you ever bought something you never used?' ] }
    ],
    part2: {
      title: 'Describe an important decision you made',
      card: 'Describe an important decision you have made in your life. You should say: what the decision was; when you made it; what other choices you had; and explain why this decision was important for you.'
    },
    part3: [
      'What important decisions do young people in your country have to make?',
      'Should young people follow their parents’ advice when making big decisions?',
      'Is it better to make decisions quickly or slowly?',
      'How can a wrong decision sometimes be a good thing?'
    ]
  },
  {
    id: 'family-daily',
    part1: [
      { topic: 'Family', questions: [
        'How much time do you spend with your family?',
        'Who are you closest to in your family?',
        'What activities does your family do together?',
        'Are family relationships in your country changing?' ] },
      { topic: 'Daily routine', questions: [
        'What is your typical day like?',
        'Are you a morning person or an evening person?',
        'What part of your day do you enjoy most?',
        'Would you like to change anything about your daily routine?' ] }
    ],
    part2: {
      title: 'Describe a happy childhood memory',
      card: 'Describe a happy memory from your childhood. You should say: what happened; where it happened; who was with you; and explain why you remember it so clearly.'
    },
    part3: [
      'Why do people often remember their childhood as a happy time?',
      'How is childhood today different from your parents’ childhood?',
      'Do children today have too much pressure at school?',
      'What role should grandparents play in raising children?'
    ]
  },
  {
    id: 'films-nature',
    part1: [
      { topic: 'Films', questions: [
        'How often do you watch films?',
        'What kind of films do you like?',
        'Do you prefer watching films at home or at the cinema?',
        'What was the last film you watched?' ] },
      { topic: 'Nature and parks', questions: [
        'Are there many parks where you live?',
        'How often do you spend time in nature?',
        'Did you spend time outdoors as a child?',
        'Do you prefer the mountains or the seaside?' ] }
    ],
    part2: {
      title: 'Describe a goal you want to achieve',
      card: 'Describe a goal you would like to achieve in the future. You should say: what the goal is; when you decided on it; what you need to do to achieve it; and explain how you will feel if you achieve it.'
    },
    part3: [
      'Why is it important for people to have goals?',
      'Should people share their goals with others or keep them private?',
      'Why do many people give up on their goals?',
      'Is money a good motivation for achieving goals?'
    ]
  },
  {
    id: 'pred-01-a-tall-building',
    part1: [
      { topic: 'Work or studies', questions: [
        'Where do you study?',
        'Are you working or are you a student?',
        'What do you dislike about your major?',
        'Do you think AI is helpful for learning?' ] },
      { topic: 'Hometown', questions: [
        'Where is your hometown?',
        'What kind of place is it?',
        'How long have you lived there?',
        'Do you know many people who live nearby?' ] }
    ],
    part2: {
      title: 'Describe a tall building you like or dislike',
      card: 'Describe a tall building you like or dislike. You should say: where the building is; what the building looks like, including its height, design and function; whether you like it or dislike it, and why; and explain how living or working in such a building might affect people.'
    },
    part3: [
      'What are the advantages and disadvantages of living in tall buildings?',
      'Do you think cities should build more tall buildings?',
      'Why do many companies build skyscrapers as their offices?'
    ]
  },
  {
    id: 'pred-02-a-city-you',
    part1: [
      { topic: 'Home and accommodation', questions: [
        'How long have you lived there?',
        'Do you live with anyone else?',
        'What do you do in your home?',
        'Do you live in a house or an apartment?' ] },
      { topic: 'Parks', questions: [
        'Do you still like going to parks now?',
        'Did you like going to parks as a child?',
        'Would you like to see more parks in your city?',
        'Are there any parks you want to go to in the future?' ] }
    ],
    part2: {
      title: 'Describe a city you have been to and would like to visit again',
      card: 'Describe a city that you have been to and would like to visit again. You should say: when you visited it; what you did there; and explain why you would like to visit it again.'
    },
    part3: [
      'What makes a city attractive to visitors?',
      'How are cities in your country different from those abroad?',
      'Why do people like visiting big cities?'
    ]
  },
  {
    id: 'pred-03-a-live-sports',
    part1: [
      { topic: 'Food', questions: [
        'How often do you eat out?',
        'Do you eat different foods at different times of the year?',
        'Is it important for people to have meals with their families?',
        'Do you like trying food from other countries?' ] },
      { topic: 'The area you live in', questions: [
        'Do you live in a noisy or a quiet area?',
        'Do you know any famous people in your area?',
        'Is the area where you live crowded?',
        'Where do you like to go in that area?' ] }
    ],
    part2: {
      title: 'Describe a live sports event you watched and liked',
      card: 'Describe a live sports event you watched and liked. You should say: when and where you watched it; who you watched it with; and explain why you liked it.'
    },
    part3: [
      'Why do people enjoy watching sports events live?',
      'Is watching sports live better than watching on TV?',
      'Should governments invest in hosting big sports events?'
    ]
  },
  {
    id: 'pred-04-an-item-on',
    part1: [
      { topic: 'Pets and animals', questions: [
        'Have you ever been to a zoo?',
        'Have you ever had a pet before?',
        'Do you think it is important for people to take care of animals?',
        'What is your favourite animal?' ] },
      { topic: 'Cars and driving', questions: [
        'Have you ever had a long car journey?',
        'Do you prefer driving a car or walking?',
        'Do you prefer being a driver or a passenger?',
        'Did you enjoy travelling by car when you were a child?' ] }
    ],
    part2: {
      title: 'Describe an item on which you spent more than expected',
      card: 'Describe an item on which you spent more than you expected. You should say: what it is; how much you spent on it; why you bought it; and explain why you think you spent more than expected.'
    },
    part3: [
      'Do young people spend more money than older people?',
      'What do young people in your country usually spend their money on?',
      'Why do people sometimes spend more than they planned?'
    ]
  },
  {
    id: 'pred-05-a-place-where',
    part1: [
      { topic: 'Headphones', questions: [
        'Do you use headphones?',
        'When would you use headphones?',
        'What type of headphones do you use?',
        'In what conditions would you not use headphones?' ] },
      { topic: 'Clothing', questions: [
        'Do you wear different clothes on weekdays and weekends?',
        'What kind of clothes do you like to wear?',
        'Do you prefer comfortable clothes or smart clothes?',
        'Will your style of clothes change in the future?' ] }
    ],
    part2: {
      title: 'Describe a place where you had a holiday',
      card: 'Describe a place where you had a holiday. You should say: where it was; when you went there; what you did there; and explain why you would recommend this place to others.'
    },
    part3: [
      'Where do people in your country often go for holidays?',
      'What kinds of places do people like to visit on holiday?',
      'Why are some destinations more popular than others?'
    ]
  },
  {
    id: 'pred-06-a-time-you',
    part1: [
      { topic: 'Gifts', questions: [
        'What do you consider when choosing a gift?',
        'Have you ever received a really good present?',
        'Have you ever given someone a present that you made yourself?',
        'Do you like buying gifts for people?' ] },
      { topic: 'Scenery', questions: [
        'Do you look out of the window at the scenery when travelling?',
        'Do you like to take scenery pictures?',
        'Is there much good scenery in the area where you live?',
        'What are the most beautiful sights you have seen while travelling?' ] }
    ],
    part2: {
      title: 'Describe a time you gave advice to a friend',
      card: 'Describe a time you gave advice to a friend. You should say: who the friend was; what the advice was about; why you gave the advice; and explain whether the friend followed your advice.'
    },
    part3: [
      'Do people usually take advice from their friends?',
      'Is it better to ask friends or family for advice?',
      'When should people seek professional advice?'
    ]
  },
  {
    id: 'pred-07-a-kind-of',
    part1: [
      { topic: 'Sports teams', questions: [
        'Have you ever been part of a sports team?',
        'What do you think people can learn from playing in a sports team?',
        'Are team sports popular in your country?',
        'Do you prefer team sports or individual sports?' ] },
      { topic: 'Singing', questions: [
        'Do you often sing now?',
        'Do you like listening to other people sing?',
        'Is singing popular among people around you?',
        'Did you like singing when you were a child?' ] }
    ],
    part2: {
      title: 'Describe a kind of food people eat during a special event',
      card: 'Describe a kind of food people eat during a special event. You should say: what the food is; which special occasions people eat it on; how it is made or where people get it; and explain why this food is special to you or to people.'
    },
    part3: [
      'Have festival foods changed over time?',
      'What is the most popular festival food in your country?',
      'Why do people eat special foods on special occasions?'
    ]
  },
  {
    id: 'pred-08-a-person-who',
    part1: [
      { topic: 'Outer space and stars', questions: [
        'Do you want to know more about outer space?',
        'Have you ever learnt about outer space and stars?',
        'Do you like science fiction movies?',
        'Do you want to go into outer space in the future?' ] },
      { topic: 'Watches', questions: [
        'Do you wear a watch?',
        'Have you ever got a watch as a gift?',
        'Do you think it is important to wear a watch?',
        'Why do some people wear expensive watches?' ] }
    ],
    part2: {
      title: 'Describe a person who likes to help others',
      card: 'Describe a person who likes to help others. You should say: who this person is; how often he or she helps others; how and why he or she helps others; and explain how you feel about this person.'
    },
    part3: [
      'Do people help strangers in your country?',
      'In what professions do people help others a lot?',
      'Why are some people willing to help others?'
    ]
  },
  {
    id: 'pred-09-a-movie-you',
    part1: [
      { topic: 'The city you live in', questions: [
        'How long have you lived in this city?',
        'What do you usually do in a modern city?',
        'What city do you live in?',
        'Are there big changes in this city?' ] },
      { topic: 'Buildings', questions: [
        'Do you take photos of buildings?',
        'Do you often visit historic buildings?',
        'Do you want to live in a tall building?',
        'Are there any tall buildings near your home?' ] }
    ],
    part2: {
      title: 'Describe a movie you watched and enjoyed recently',
      card: 'Describe a movie you watched and enjoyed recently. You should say: when and where you watched it; who you watched it with; what it was about; and explain why you watched this movie.'
    },
    part3: [
      'What qualities make a good actor?',
      'Is self-confidence important for actors?',
      'Do people in your country prefer watching films at home or at the cinema?'
    ]
  },
  {
    id: 'pred-10-a-boring-place',
    part1: [
      { topic: 'Morning time', questions: [
        'What do you usually do in the morning?',
        'Do you spend your mornings the same way on weekends and weekdays?',
        'Is breakfast important?',
        'Do you like getting up early in the morning?' ] },
      { topic: 'Websites', questions: [
        'What kinds of website do you usually visit?',
        'What are the most popular websites in your country?',
        'Has a website you visit changed since you last went on it?',
        'Do you prefer getting information from websites or books?' ] }
    ],
    part2: {
      title: 'Describe a boring place',
      card: 'Describe a boring place. You should say: where it is; when you went there; who you went with; and explain what you did or could do to avoid boredom.'
    },
    part3: [
      'Is boredom a bad thing?',
      'What kinds of places do people find boring?',
      'Why do people sometimes feel bored?'
    ]
  },
  {
    id: 'pred-11-a-time-when',
    part1: [
      { topic: 'Neatness', questions: [
        'Do you think you are a tidy person?',
        'Do you keep your room or workspace tidy?',
        'Is it important for your study or work environment to be neat?',
        'Did your parents teach you to be tidy when you were young?' ] },
      { topic: 'Music', questions: [
        'Have you learned about music at school?',
        'Do you know how to play any musical instruments?',
        'Do you think all children should have music lessons at school?',
        'Do you think it is easy to learn to play a musical instrument?' ] }
    ],
    part2: {
      title: 'Describe a time when you got up early',
      card: 'Describe a time when you got up early. You should say: when it was; what you did; why you got up early; and explain how you felt about it.'
    },
    part3: [
      'Do you know anyone who likes to get up early?',
      'What kinds of jobs require people to get up early?',
      'Why do people get up early?'
    ]
  },
  {
    id: 'pred-12-a-good-childhood',
    part1: [
      { topic: 'Teachers', questions: [
        'Is it easy to remember your teachers in elementary school?',
        'Do you think teachers are different now than when your parents were students?',
        'Who was your favourite teacher?',
        'Which do you prefer, primary school or high school teachers?' ] },
      { topic: 'Reading', questions: [
        'When do you need to read carefully, and when not?',
        'Do you like reading?',
        'Do you prefer scanning or detailed reading?',
        'Do you prefer to read on paper or on a screen?' ] }
    ],
    part2: {
      title: 'Describe a good childhood friend',
      card: 'Describe a good childhood friend. You should say: who this friend is; how you met each other; what you usually did together; and explain why you were good friends.'
    },
    part3: [
      'How do people make friends when they are young?',
      'Do people stay in touch with childhood friends in your country?',
      'Why are childhood friendships often special?'
    ]
  },
  {
    id: 'pred-13-a-person-who',
    part1: [
      { topic: 'Shopping', questions: [
        'How often do you go shopping?',
        'Do you like shopping?',
        'What are the advantages of online shopping?',
        'What are the disadvantages of online shopping?' ] },
      { topic: 'Walking', questions: [
        'Do you walk a lot?',
        'Why do people like to walk in parks?',
        'Where did you go for a walk lately?',
        'Where would you like to take a long walk if you had the chance?' ] }
    ],
    part2: {
      title: 'Describe a person who is very good at learning languages',
      card: 'Describe a person who is very good at learning languages. You should say: who this person is; how you know this person; what languages he or she can speak; and explain why you think he or she is good at learning languages.'
    },
    part3: [
      'How do children learn languages?',
      'What are the benefits of learning a foreign language?',
      'What difficulties do people face when learning a new language?'
    ]
  },
  {
    id: 'pred-14-a-quiet-place',
    part1: [
      { topic: 'Science', questions: [
        'Do you think science is important in daily life?',
        'Do you like science?',
        'Why do you think some people enjoy learning science?',
        'What science subject did you learn at school?' ] },
      { topic: 'Memory', questions: [
        'Have you ever forgotten something important?',
        'Is it hard for you to remember people\'s names?',
        'What do you need to remember in your daily life?',
        'Are you good at memorising things?' ] }
    ],
    part2: {
      title: 'Describe a quiet place',
      card: 'Describe a quiet place. You should say: where it is; when you go there; and explain why you like this place.'
    },
    part3: [
      'Are there many quiet places in cities today?',
      'Do young and old people prefer different kinds of places?',
      'Why do people like quiet places?'
    ]
  },
  {
    id: 'pred-15-an-advertisement-with',
    part1: [
      { topic: 'Jokes and comedy', questions: [
        'Do you think laughing is important in daily life?',
        'Are you good at telling jokes?',
        'Do your friends like telling jokes?',
        'Why do people enjoy humorous things?' ] },
      { topic: 'Work or studies', questions: [
        'Where do you study?',
        'Are you working or are you a student?',
        'What do you dislike about your major?',
        'Do you think AI is helpful for learning?' ] }
    ],
    part2: {
      title: 'Describe an advertisement with a famous person in it',
      card: 'Describe an advertisement with a famous person in it. You should say: who the person is; where you can see it; what the advertisement is about; and explain how you feel about the advertisement.'
    },
    part3: [
      'Are advertisements useful for consumers?',
      'Do advertisements influence what people buy?',
      'What kinds of advertisements are most common in your country?'
    ]
  },
  {
    id: 'pred-16-a-family-member',
    part1: [
      { topic: 'Hometown', questions: [
        'Where is your hometown?',
        'What kind of place is it?',
        'How long have you lived there?',
        'Do you know many people who live nearby?' ] },
      { topic: 'Home and accommodation', questions: [
        'How long have you lived there?',
        'Do you live with anyone else?',
        'What do you do in your home?',
        'Do you live in a house or an apartment?' ] }
    ],
    part2: {
      title: 'Describe a family member you are proud of',
      card: 'Describe a family member you are proud of. You should say: who this person is; what he or she has achieved; why you are proud of this person; and explain how this person has influenced you.'
    },
    part3: [
      'When do parents feel proud of their children?',
      'Has the role of family changed in recent years?',
      'Why is family important in your country?'
    ]
  },
  {
    id: 'pred-17-a-piece-of',
    part1: [
      { topic: 'Parks', questions: [
        'Do you still like going to parks now?',
        'Did you like going to parks as a child?',
        'Would you like to see more parks in your city?',
        'Are there any parks you want to go to in the future?' ] },
      { topic: 'Food', questions: [
        'How often do you eat out?',
        'Do you eat different foods at different times of the year?',
        'Is it important for people to have meals with their families?',
        'Do you like trying food from other countries?' ] }
    ],
    part2: {
      title: 'Describe a piece of technology (not a phone) you would like to own',
      card: 'Describe a piece of technology, other than a phone, that you would like to own. You should say: what it is; how much it costs; what you will use it for; and explain why you would like to own it.'
    },
    part3: [
      'How has technology changed the way people work?',
      'Do you think people rely too much on technology?',
      'What modern technological devices are most common in your country?'
    ]
  },
  {
    id: 'pred-18-a-time-you',
    part1: [
      { topic: 'The area you live in', questions: [
        'Do you live in a noisy or a quiet area?',
        'Do you know any famous people in your area?',
        'Is the area where you live crowded?',
        'Where do you like to go in that area?' ] },
      { topic: 'Pets and animals', questions: [
        'Have you ever been to a zoo?',
        'Have you ever had a pet before?',
        'Do you think it is important for people to take care of animals?',
        'What is your favourite animal?' ] }
    ],
    part2: {
      title: 'Describe a time you persuaded someone to do something',
      card: 'Describe a time you persuaded someone to do something. You should say: who you persuaded; what you persuaded this person to do; how you persuaded him or her; and explain how you felt about this experience.'
    },
    part3: [
      'Is it easy to persuade other people?',
      'What kinds of people are good at persuading others?',
      'Should children learn how to express their opinions clearly?'
    ]
  },
  {
    id: 'pred-19-your-perfect-job',
    part1: [
      { topic: 'Cars and driving', questions: [
        'Have you ever had a long car journey?',
        'Do you prefer driving a car or walking?',
        'Do you prefer being a driver or a passenger?',
        'Did you enjoy travelling by car when you were a child?' ] },
      { topic: 'Headphones', questions: [
        'Do you use headphones?',
        'When would you use headphones?',
        'What type of headphones do you use?',
        'In what conditions would you not use headphones?' ] }
    ],
    part2: {
      title: 'Describe your perfect job',
      card: 'Describe your perfect job. You should say: what it is; where you heard about it; what you need to learn to get the job; and explain why you think it is your perfect job.'
    },
    part3: [
      'Are salary and interest equally important?',
      'Do most people in your country enjoy their jobs?',
      'What factors do people consider when choosing a job?'
    ]
  },
  {
    id: 'pred-20-an-ambition-or',
    part1: [
      { topic: 'Clothing', questions: [
        'Do you wear different clothes on weekdays and weekends?',
        'What kind of clothes do you like to wear?',
        'Do you prefer comfortable clothes or smart clothes?',
        'Will your style of clothes change in the future?' ] },
      { topic: 'Gifts', questions: [
        'What do you consider when choosing a gift?',
        'Have you ever received a really good present?',
        'Have you ever given someone a present that you made yourself?',
        'Do you like buying gifts for people?' ] }
    ],
    part2: {
      title: 'Describe an ambition or dream you have',
      card: 'Describe an ambition or dream you have. You should say: what your ambition or dream is; when you first had it; why it is important to you; and explain what might stop you from achieving it.'
    },
    part3: [
      'Is ambition important for young people?',
      'What do most young people in your country dream of?',
      'Do different generations have different dreams?'
    ]
  },
  {
    id: 'pred-21-an-animal-character',
    part1: [
      { topic: 'Scenery', questions: [
        'Do you look out of the window at the scenery when travelling?',
        'Do you like to take scenery pictures?',
        'Is there much good scenery in the area where you live?',
        'What are the most beautiful sights you have seen while travelling?' ] },
      { topic: 'Sports teams', questions: [
        'Have you ever been part of a sports team?',
        'What do you think people can learn from playing in a sports team?',
        'Are team sports popular in your country?',
        'Do you prefer team sports or individual sports?' ] }
    ],
    part2: {
      title: 'Describe an animal character in a story or film',
      card: 'Describe an animal character in a story or film. You should say: what the animal character is; what role it plays in the story; and explain what you learned from the character or the story.'
    },
    part3: [
      'What kinds of animals often appear in stories for children?',
      'Is it necessary for children to learn about animals at school?',
      'Why do storytellers like using animals instead of humans?'
    ]
  },
  {
    id: 'pred-22-someone-you-know',
    part1: [
      { topic: 'Singing', questions: [
        'Do you often sing now?',
        'Do you like listening to other people sing?',
        'Is singing popular among people around you?',
        'Did you like singing when you were a child?' ] },
      { topic: 'Outer space and stars', questions: [
        'Do you want to know more about outer space?',
        'Have you ever learnt about outer space and stars?',
        'Do you like science fiction movies?',
        'Do you want to go into outer space in the future?' ] }
    ],
    part2: {
      title: 'Describe someone you know who wants to work in the medical field',
      card: 'Describe someone you know who wants to work in the medical field. You should say: who the person is; what medical job they want to do; when they first had this idea; and explain how you feel about their choice.'
    },
    part3: [
      'Is it difficult to be a doctor?',
      'Do you think learning biology or physics is useful for students?',
      'Why do some people want to be doctors?'
    ]
  },
  {
    id: 'pred-23-a-tv-or',
    part1: [
      { topic: 'Watches', questions: [
        'Do you wear a watch?',
        'Have you ever got a watch as a gift?',
        'Do you think it is important to wear a watch?',
        'Why do some people wear expensive watches?' ] },
      { topic: 'The city you live in', questions: [
        'How long have you lived in this city?',
        'What do you usually do in a modern city?',
        'What city do you live in?',
        'Are there big changes in this city?' ] }
    ],
    part2: {
      title: 'Describe a TV or online programme you like',
      card: 'Describe a TV or online programme you like. You should say: what it is; when and where you watch it; what it is about; and explain why you like it.'
    },
    part3: [
      'Has TV become less popular than before?',
      'Do people prefer watching TV or online videos now?',
      'What kinds of TV programmes are popular in your country?'
    ]
  },
  {
    id: 'pred-24-a-person-who',
    part1: [
      { topic: 'Buildings', questions: [
        'Do you take photos of buildings?',
        'Do you often visit historic buildings?',
        'Do you want to live in a tall building?',
        'Are there any tall buildings near your home?' ] },
      { topic: 'Morning time', questions: [
        'What do you usually do in the morning?',
        'Do you spend your mornings the same way on weekends and weekdays?',
        'Is breakfast important?',
        'Do you like getting up early in the morning?' ] }
    ],
    part2: {
      title: 'Describe a person who learns new things without a teacher',
      card: 'Describe a person who learns new things without a teacher. You should say: who this person is; what they learned; how they learned it; and explain how you feel about this person.'
    },
    part3: [
      'What are the advantages of self-learning?',
      'Can people learn everything by themselves?',
      'Is the internet a good way to learn new things?'
    ]
  },
  {
    id: 'pred-25-a-person-you',
    part1: [
      { topic: 'Websites', questions: [
        'What kinds of website do you usually visit?',
        'What are the most popular websites in your country?',
        'Has a website you visit changed since you last went on it?',
        'Do you prefer getting information from websites or books?' ] },
      { topic: 'Neatness', questions: [
        'Do you think you are a tidy person?',
        'Do you keep your room or workspace tidy?',
        'Is it important for your study or work environment to be neat?',
        'Did your parents teach you to be tidy when you were young?' ] }
    ],
    part2: {
      title: 'Describe a person you know who runs a successful business',
      card: 'Describe a person you know who runs a successful business. You should say: who this person is; what kind of business he or she runs; how you knew about this business; and explain why you think this business is successful.'
    },
    part3: [
      'Are family businesses common in your country?',
      'What qualities does a successful businessperson need?',
      'Why do some people like to run their own business?'
    ]
  },
  {
    id: 'pred-26-an-occasion-when',
    part1: [
      { topic: 'Music', questions: [
        'Have you learned about music at school?',
        'Do you know how to play any musical instruments?',
        'Do you think all children should have music lessons at school?',
        'Do you think it is easy to learn to play a musical instrument?' ] },
      { topic: 'Teachers', questions: [
        'Is it easy to remember your teachers in elementary school?',
        'Do you think teachers are different now than when your parents were students?',
        'Who was your favourite teacher?',
        'Which do you prefer, primary school or high school teachers?' ] }
    ],
    part2: {
      title: 'Describe an occasion when you could not use your mobile phone',
      card: 'Describe an occasion when you could not use your mobile phone. You should say: when it was; why you could not use your mobile phone; and explain how you felt about it.'
    },
    part3: [
      'Do you think people rely too much on phones?',
      'When should people not use phones?',
      'Why are mobile phones so important nowadays?'
    ]
  },
  {
    id: 'pred-27-a-famous-person',
    part1: [
      { topic: 'Reading', questions: [
        'When do you need to read carefully, and when not?',
        'Do you like reading?',
        'Do you prefer scanning or detailed reading?',
        'Do you prefer to read on paper or on a screen?' ] },
      { topic: 'Shopping', questions: [
        'How often do you go shopping?',
        'Do you like shopping?',
        'What are the advantages of online shopping?',
        'What are the disadvantages of online shopping?' ] }
    ],
    part2: {
      title: 'Describe a famous person you would like to meet',
      card: 'Describe a famous person you would like to meet. You should say: who this person is; how you knew about him or her; how you would like to meet this person; and explain why you would like to meet this person.'
    },
    part3: [
      'What kinds of famous people are popular in your country?',
      'Do famous people have more influence than ordinary people?',
      'Why do people like to follow famous people?'
    ]
  },
  {
    id: 'pred-28-an-occasion-when',
    part1: [
      { topic: 'Walking', questions: [
        'Do you walk a lot?',
        'Why do people like to walk in parks?',
        'Where did you go for a walk lately?',
        'Where would you like to take a long walk if you had the chance?' ] },
      { topic: 'Science', questions: [
        'Do you think science is important in daily life?',
        'Do you like science?',
        'Why do you think some people enjoy learning science?',
        'What science subject did you learn at school?' ] }
    ],
    part2: {
      title: 'Describe an occasion when many people were smiling',
      card: 'Describe an occasion when many people were smiling. You should say: where it was; who was smiling; what happened; and explain why so many people were smiling.'
    },
    part3: [
      'Do children smile more than adults?',
      'Can smiling make people feel happier?',
      'Why do people smile?'
    ]
  },
  {
    id: 'pred-29-a-time-when',
    part1: [
      { topic: 'Memory', questions: [
        'Have you ever forgotten something important?',
        'Is it hard for you to remember people\'s names?',
        'What do you need to remember in your daily life?',
        'Are you good at memorising things?' ] },
      { topic: 'Jokes and comedy', questions: [
        'Do you think laughing is important in daily life?',
        'Are you good at telling jokes?',
        'Do your friends like telling jokes?',
        'Why do people enjoy humorous things?' ] }
    ],
    part2: {
      title: 'Describe a time when your friend did not reply to your message for a long time',
      card: 'Describe a time when your friend did not reply to your message for a long time. You should say: who the friend was; when it happened; why they did not reply to your message; and explain how you felt about this experience.'
    },
    part3: [
      'Do you prefer texting or calling?',
      'How has the way people communicate changed?',
      'Why do people sometimes not reply to messages quickly?'
    ]
  },
  {
    id: 'pred-30-a-place-you',
    part1: [
      { topic: 'Work or studies', questions: [
        'Where do you study?',
        'Are you working or are you a student?',
        'What do you dislike about your major?',
        'Do you think AI is helpful for learning?' ] },
      { topic: 'Hometown', questions: [
        'Where is your hometown?',
        'What kind of place is it?',
        'How long have you lived there?',
        'Do you know many people who live nearby?' ] }
    ],
    part2: {
      title: 'Describe a place you want to visit but do not want to live in',
      card: 'Describe a place you want to visit but would not want to live in. You should say: what the place is; where it is; why you want to visit it; and explain why you would not like to live there.'
    },
    part3: [
      'Is it better to travel alone or with others?',
      'What kinds of places do people like to visit on holiday?',
      'Why do people enjoy visiting new places?'
    ]
  },
  {
    id: 'pred-31-a-place-that',
    part1: [
      { topic: 'Home and accommodation', questions: [
        'How long have you lived there?',
        'Do you live with anyone else?',
        'What do you do in your home?',
        'Do you live in a house or an apartment?' ] },
      { topic: 'Parks', questions: [
        'Do you still like going to parks now?',
        'Did you like going to parks as a child?',
        'Would you like to see more parks in your city?',
        'Are there any parks you want to go to in the future?' ] }
    ],
    part2: {
      title: 'Describe a place that you love to go shopping',
      card: 'Describe a place that you love to go shopping. You should say: where the place is; how often you go there; what people can buy there; and explain why you love to go shopping there.'
    },
    part3: [
      'Do men and women shop differently?',
      'Do people shop more during festivals?',
      'How have people\'s shopping habits changed in recent years?'
    ]
  },
  {
    id: 'pred-32-a-difficult-thing',
    part1: [
      { topic: 'Food', questions: [
        'How often do you eat out?',
        'Do you eat different foods at different times of the year?',
        'Is it important for people to have meals with their families?',
        'Do you like trying food from other countries?' ] },
      { topic: 'The area you live in', questions: [
        'Do you live in a noisy or a quiet area?',
        'Do you know any famous people in your area?',
        'Is the area where you live crowded?',
        'Where do you like to go in that area?' ] }
    ],
    part2: {
      title: 'Describe a difficult thing you did and succeeded in',
      card: 'Describe a difficult thing you did and succeeded in. You should say: what it was; why it was difficult; what you did to succeed; and explain how you felt after succeeding.'
    },
    part3: [
      'Are young people today afraid of difficulties?',
      'What qualities help people overcome challenges?',
      'Why do some people give up easily when facing difficulties?'
    ]
  },
  {
    id: 'pred-33-a-new-law',
    part1: [
      { topic: 'Pets and animals', questions: [
        'Have you ever been to a zoo?',
        'Have you ever had a pet before?',
        'Do you think it is important for people to take care of animals?',
        'What is your favourite animal?' ] },
      { topic: 'Cars and driving', questions: [
        'Have you ever had a long car journey?',
        'Do you prefer driving a car or walking?',
        'Do you prefer being a driver or a passenger?',
        'Did you enjoy travelling by car when you were a child?' ] }
    ],
    part2: {
      title: 'Describe a new law you would like to introduce to your country',
      card: 'Describe a new law you would like to introduce to your country. You should say: what law it is; what changes this law would bring; whether this new law would be popular; and explain why you would like to introduce this law.'
    },
    part3: [
      'Do most people in your country obey the law?',
      'Why are laws important in a country?',
      'What rules should students follow at school?'
    ]
  },
  {
    id: 'pred-34-a-home-you',
    part1: [
      { topic: 'Headphones', questions: [
        'Do you use headphones?',
        'When would you use headphones?',
        'What type of headphones do you use?',
        'In what conditions would you not use headphones?' ] },
      { topic: 'Clothing', questions: [
        'Do you wear different clothes on weekdays and weekends?',
        'What kind of clothes do you like to wear?',
        'Do you prefer comfortable clothes or smart clothes?',
        'Will your style of clothes change in the future?' ] }
    ],
    part2: {
      title: 'Describe a home you like to visit but do not want to live in',
      card: 'Describe a home you like to visit but would not want to live in. You should say: whose home it is; how often you visit it; what it is like inside; and explain why you would not like to live there.'
    },
    part3: [
      'What do people usually do when they visit others?',
      'Do people in your country like to visit others\' homes?',
      'What kind of gifts do people bring when they visit others?'
    ]
  },
  {
    id: 'pred-35-a-child-who',
    part1: [
      { topic: 'Gifts', questions: [
        'What do you consider when choosing a gift?',
        'Have you ever received a really good present?',
        'Have you ever given someone a present that you made yourself?',
        'Do you like buying gifts for people?' ] },
      { topic: 'Scenery', questions: [
        'Do you look out of the window at the scenery when travelling?',
        'Do you like to take scenery pictures?',
        'Is there much good scenery in the area where you live?',
        'What are the most beautiful sights you have seen while travelling?' ] }
    ],
    part2: {
      title: 'Describe a child who likes drawing or painting',
      card: 'Describe a child who likes drawing or painting. You should say: how you know him or her; what he or she is like; how often he or she draws; and explain why you think he or she likes drawing.'
    },
    part3: [
      'Are art classes important for children?',
      'Why do many children like drawing?',
      'How can parents support their children\'s hobbies?'
    ]
  },
  {
    id: 'pred-36-a-park-or',
    part1: [
      { topic: 'Sports teams', questions: [
        'Have you ever been part of a sports team?',
        'What do you think people can learn from playing in a sports team?',
        'Are team sports popular in your country?',
        'Do you prefer team sports or individual sports?' ] },
      { topic: 'Singing', questions: [
        'Do you often sing now?',
        'Do you like listening to other people sing?',
        'Is singing popular among people around you?',
        'Did you like singing when you were a child?' ] }
    ],
    part2: {
      title: 'Describe a park or garden you visited',
      card: 'Describe a park or garden you visited. You should say: where it is; when you went there; what you did there; and explain why you remember this park or garden.'
    },
    part3: [
      'Why do people like going to parks or gardens?',
      'Should cities have more public green spaces?',
      'What can people do to protect parks and gardens?'
    ]
  },
  {
    id: 'pred-37-a-person-who',
    part1: [
      { topic: 'Outer space and stars', questions: [
        'Do you want to know more about outer space?',
        'Have you ever learnt about outer space and stars?',
        'Do you like science fiction movies?',
        'Do you want to go into outer space in the future?' ] },
      { topic: 'Watches', questions: [
        'Do you wear a watch?',
        'Have you ever got a watch as a gift?',
        'Do you think it is important to wear a watch?',
        'Why do some people wear expensive watches?' ] }
    ],
    part2: {
      title: 'Describe a person who gave you smart advice',
      card: 'Describe a person who gave you smart advice. You should say: who this person is; what the problem was; what solution he or she found; and explain why you think it was a clever solution.'
    },
    part3: [
      'Are very clever children usually happy?',
      'Are children born clever or do they learn to be clever?',
      'How important are schools in helping children become clever?'
    ]
  },
  {
    id: 'pred-38-a-time-when',
    part1: [
      { topic: 'The city you live in', questions: [
        'How long have you lived in this city?',
        'What do you usually do in a modern city?',
        'What city do you live in?',
        'Are there big changes in this city?' ] },
      { topic: 'Buildings', questions: [
        'Do you take photos of buildings?',
        'Do you often visit historic buildings?',
        'Do you want to live in a tall building?',
        'Are there any tall buildings near your home?' ] }
    ],
    part2: {
      title: 'Describe a time when you changed your mind',
      card: 'Describe a time when you changed your mind. You should say: what the opinion was; what made you change your previous opinion; why you changed it; and explain how you felt about it.'
    },
    part3: [
      'Is it a sign of weakness to change one\'s opinion?',
      'Why do people change their opinions?',
      'Should people listen to others before forming an opinion?'
    ]
  },
  {
    id: 'pred-39-a-time-when',
    part1: [
      { topic: 'Morning time', questions: [
        'What do you usually do in the morning?',
        'Do you spend your mornings the same way on weekends and weekdays?',
        'Is breakfast important?',
        'Do you like getting up early in the morning?' ] },
      { topic: 'Websites', questions: [
        'What kinds of website do you usually visit?',
        'What are the most popular websites in your country?',
        'Has a website you visit changed since you last went on it?',
        'Do you prefer getting information from websites or books?' ] }
    ],
    part2: {
      title: 'Describe a time when you changed your plan',
      card: 'Describe a time when you changed your plan. You should say: when this happened; what made you change the plan; what the new plan was; and explain how you felt about the change.'
    },
    part3: [
      'Are young people good at making plans?',
      'What kinds of plans do people often make?',
      'Do you think it is important to make plans?'
    ]
  },
  {
    id: 'pred-40-a-time-when',
    part1: [
      { topic: 'Neatness', questions: [
        'Do you think you are a tidy person?',
        'Do you keep your room or workspace tidy?',
        'Is it important for your study or work environment to be neat?',
        'Did your parents teach you to be tidy when you were young?' ] },
      { topic: 'Music', questions: [
        'Have you learned about music at school?',
        'Do you know how to play any musical instruments?',
        'Do you think all children should have music lessons at school?',
        'Do you think it is easy to learn to play a musical instrument?' ] }
    ],
    part2: {
      title: 'Describe a time when you needed to use your imagination',
      card: 'Describe a time when you needed to use your imagination. You should say: when it was; why you needed to use your imagination; how difficult or easy it was; and explain how you felt about it.'
    },
    part3: [
      'How important is imagination for children?',
      'What games help develop children\'s imagination?',
      'What school subjects help develop children\'s imagination?'
    ]
  }
];
