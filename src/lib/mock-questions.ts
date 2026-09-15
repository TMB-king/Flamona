/* Flamona · Speaking Mock — real IELTS-style question bank.
   88 sets: a learner sitting a mock a day would not meet the same card twice
   in three months.
   Ported 1:1 from legacy /mock-questions.js (window.VW_MOCK_SETS).
   One full set = Part 1 (2 topics), Part 2 (cue card), Part 3 (discussion).
   A random set is picked for every mock and injected into the examiner prompt. */

export interface MockPart1Topic {
  topic: string;
  questions: string[];
}
export interface MockPart2 {
  title: string;
  card: string;
}
export interface MockSet {
  id: string;
  part1: MockPart1Topic[];
  part2: MockPart2;
  part3: string[];
}

export const MOCK_SETS: MockSet[] = [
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
  },
  {
    id: 'pred-41-a-skill-you',
    part1: [
      { topic: 'Hometown', questions: [
        'Where is your hometown?',
        'What is the best thing about living there?',
        'Is there anything you would like to change about it?',
        'Do many young people stay in your hometown after they finish studying?',
      ] },
      { topic: 'Maths', questions: [
        'Did you enjoy studying maths at school?',
        'Do you use maths much in your daily life?',
        'Do you think maths is a difficult subject for most people?',
        'Is it important for children to learn to calculate without a calculator?',
      ] },
    ],
    part2: {
      title: 'Describe a skill you would like to learn',
      card: 'Describe a skill you would like to learn. You should say: what the skill is; how you would learn it; how long you think it would take; and explain why you want to learn this skill.'
    },
    part3: [
      'Which skills are becoming more valuable in the modern workplace?',
      'Should schools spend more time on practical skills than on academic subjects?',
      'Do people learn skills more effectively online or face to face?',
      'Why do many adults stop learning new things once they start working?',
      'What are the advantages and disadvantages of learning a skill from videos?',
      'How do you think the skills people need will change in the next fifty years?',
    ],
  },
  {
    id: 'pred-42-an-old-person',
    part1: [
      { topic: 'Neighbours', questions: [
        'Do you know your neighbours well?',
        'How often do you talk to them?',
        'What makes a good neighbour?',
        'Would you like to live near your friends?',
      ] },
      { topic: 'Photographs', questions: [
        'Do you take many photographs?',
        'What do you usually photograph?',
        'Do you prefer being in photos or taking them?',
        'Do you ever look at old family photographs?',
      ] },
    ],
    part2: {
      title: 'Describe an old person you admire',
      card: 'Describe an old person you admire. You should say: who this person is; how you know them; what kind of person they are; and explain why you admire this person.'
    },
    part3: [
      'How are older people treated in society today compared with in the past?',
      'What can younger generations learn from older generations?',
      'Should companies employ more older workers?',
      'Why do some societies value age more highly than others?',
      'What are the advantages and disadvantages of several generations living together?',
      'How will growing older change as populations live longer?',
    ],
  },
  {
    id: 'pred-43-a-piece-of',
    part1: [
      { topic: 'Mobile phones', questions: [
        'How often do you use your mobile phone?',
        'What do you use it for most?',
        'Was it easy for you to learn to use your first phone?',
        'Do you think people spend too much time on their phones?',
      ] },
      { topic: 'Sleep', questions: [
        'How many hours do you usually sleep?',
        'Do you ever take short naps during the day?',
        'Do you sleep differently at weekends?',
        'What helps you sleep well?',
      ] },
    ],
    part2: {
      title: 'Describe a piece of technology you find useful',
      card: 'Describe a piece of technology you find useful. You should say: what it is; how often you use it; what you use it for; and explain why you find it so useful.'
    },
    part3: [
      'How has technology changed the way families spend time together?',
      'Do you think new technology makes life simpler or more complicated?',
      'Which age group benefits most from new technology?',
      'Should schools teach children about the risks of technology?',
      'What are the disadvantages of depending on technology for everyday tasks?',
      'How might everyday technology look in thirty years?',
    ],
  },
  {
    id: 'pred-44-a-river-or',
    part1: [
      { topic: 'Weather', questions: [
        'What kind of weather do you like best?',
        'Does the weather change much where you live?',
        'Do you check the weather forecast?',
        'Does the weather affect what you do at weekends?',
      ] },
      { topic: 'Animals', questions: [
        'Do you like animals?',
        'Are there many animals near where you live?',
        'Did you learn about animals at school?',
        'Do you enjoy watching programmes about wild animals?',
      ] },
    ],
    part2: {
      title: 'Describe a river or lake you like',
      card: 'Describe a river or lake you like. You should say: where it is; when you first saw it; what it looks like; and explain why you like this river or lake.'
    },
    part3: [
      'Why are rivers and lakes important to the towns built around them?',
      'How has water pollution changed in recent decades?',
      'Should access to natural water be free for everyone?',
      'What are the advantages and disadvantages of building dams?',
      'Do people take clean water for granted in developed countries?',
      'How might water shortages affect societies in the future?',
    ],
  },
  {
    id: 'pred-45-a-time-you',
    part1: [
      { topic: 'Transport', questions: [
        'How do you usually travel around your city?',
        'Do you prefer public transport or walking?',
        'Has transport in your area improved recently?',
        'What is the busiest time of day for transport where you live?',
      ] },
      { topic: 'Keys', questions: [
        'How many keys do you carry with you?',
        'Where do you usually keep your keys?',
        'Have you ever lost your keys?',
        'Do you think digital locks will replace ordinary keys?',
      ] },
    ],
    part2: {
      title: 'Describe a time you were late',
      card: 'Describe a time when you were late for something. You should say: what you were late for; why you were late; what happened as a result; and explain how you felt about being late.'
    },
    part3: [
      'Why do attitudes to punctuality differ from country to country?',
      'Is being on time more important in working life than in social life?',
      'Has modern transport made people more or less punctual?',
      'Should employers be strict about lateness?',
      'What are the advantages and disadvantages of planning every hour of the day?',
      'Do you think people will manage their time differently in the future?',
    ],
  },
  {
    id: 'pred-46-a-book-you',
    part1: [
      { topic: 'The internet', questions: [
        'What do you use the internet for most?',
        'When did you first start using the internet?',
        'Do you think you spend too long online?',
        'How would your daily life change without the internet?',
      ] },
      { topic: 'Handwriting', questions: [
        'Do you write much by hand these days?',
        'Do you think your handwriting is easy to read?',
        'Did your teachers pay attention to handwriting at school?',
        'Do you prefer taking notes by hand or typing them?',
      ] },
    ],
    part2: {
      title: 'Describe a book you read recently',
      card: 'Describe a book you have read recently. You should say: what the book is; why you chose to read it; what it is about; and explain what you thought of it after reading it.'
    },
    part3: [
      'Why do fewer people read books for pleasure than in the past?',
      'What role do libraries play in a modern city?',
      'Are printed books likely to disappear completely?',
      'How does reading fiction affect the way people understand others?',
      'Should schools decide which books young people read?',
      'How might the way stories are told change in the future?',
    ],
  },
  {
    id: 'pred-47-a-shop-you',
    part1: [
      { topic: 'Shopping', questions: [
        'Do you enjoy shopping?',
        'Do you prefer shopping alone or with someone?',
        'How often do you buy things online?',
        'Do you make a list before you go shopping?',
      ] },
      { topic: 'Colours', questions: [
        'What is your favourite colour?',
        'Do you wear bright colours often?',
        'Do colours affect the way you feel?',
        'Are there colours you would never paint a room?',
      ] },
    ],
    part2: {
      title: 'Describe a shop you enjoy going to',
      card: 'Describe a shop you enjoy going to. You should say: where the shop is; what it sells; how often you go there; and explain why you enjoy going to this shop.'
    },
    part3: [
      'How has online shopping changed high streets and city centres?',
      'Why do some people enjoy shopping as a leisure activity?',
      'Should small independent shops be protected from large chains?',
      'What are the advantages and disadvantages of shopping centres?',
      'Do advertisements make people buy things they do not need?',
      'How do you think people will buy everyday goods in twenty years?',
    ],
  },
  {
    id: 'pred-48-a-decision-that',
    part1: [
      { topic: 'Patience', questions: [
        'Do you consider yourself a patient person?',
        'In what situations do you find it hard to wait?',
        'Are you more patient now than you were as a child?',
        'Do you think patience can be learned?',
      ] },
      { topic: 'Work or study', questions: [
        'Do you work or are you a student?',
        'What is a typical day like for you?',
        'What part of it do you enjoy most?',
        'Would you like to change anything about it?',
      ] },
    ],
    part2: {
      title: 'Describe a decision that took a long time',
      card: 'Describe a decision that took you a long time to make. You should say: what the decision was; why it was difficult; who helped you decide; and explain how you felt once you had made it.'
    },
    part3: [
      'Why do some people find making decisions so difficult?',
      'Is it better to decide quickly or to consider every option?',
      'How much should people rely on the advice of others when deciding?',
      'Do you think having more choice makes people happier?',
      'What are the advantages and disadvantages of making decisions in a group?',
      'How could technology change the way important decisions are made?',
    ],
  },
  {
    id: 'pred-49-a-subject-you',
    part1: [
      { topic: 'Maths', questions: [
        'Do you use numbers much in your work or studies?',
        'Were you good at maths at school?',
        'Do you find it easy to remember phone numbers?',
        'Do you think maths lessons should be more practical?',
      ] },
      { topic: 'Weekends', questions: [
        'What do you usually do at weekends?',
        'Do you prefer to stay at home or go out?',
        'Do your weekends feel long enough?',
        'Did you spend weekends differently as a child?',
      ] },
    ],
    part2: {
      title: 'Describe a subject you disliked at school',
      card: 'Describe a school subject you did not enjoy. You should say: what the subject was; when you studied it; why you did not enjoy it; and explain whether your opinion of it has changed since then.'
    },
    part3: [
      'Why do students often dislike certain subjects?',
      'Should all students study the same subjects until they are sixteen?',
      'How much difference does a teacher make to a student\'s interest in a subject?',
      'Are practical subjects valued as highly as academic ones?',
      'What are the advantages and disadvantages of letting students choose their own subjects?',
      'How might the school curriculum need to change in the coming decades?',
    ],
  },
  {
    id: 'pred-50-a-journey-by',
    part1: [
      { topic: 'Transport', questions: [
        'Do you often travel by train or bus?',
        'What do you usually do during a long journey?',
        'Is public transport expensive in your country?',
        'Do you think more people should use public transport?',
      ] },
      { topic: 'Music', questions: [
        'What kind of music do you listen to?',
        'When do you usually listen to music?',
        'Has your taste in music changed over the years?',
        'Do you ever listen to music while you are working or studying?',
      ] },
    ],
    part2: {
      title: 'Describe a journey by train or bus',
      card: 'Describe a journey you made by train or bus. You should say: where you were going; who you travelled with; what the journey was like; and explain why you remember this journey.'
    },
    part3: [
      'Why do some people prefer trains to planes for long journeys?',
      'How has public transport changed in cities over the last thirty years?',
      'Should governments spend more on railways than on roads?',
      'What are the advantages and disadvantages of travelling slowly?',
      'How does good transport affect the economy of a region?',
      'What might long-distance travel look like in the future?',
    ],
  },
  {
    id: 'pred-51-a-gift-you',
    part1: [
      { topic: 'Gifts', questions: [
        'When do people give gifts in your country?',
        'Do you find it easy to choose a gift?',
        'Do you prefer giving gifts or receiving them?',
        'Is it common to give money as a gift where you live?',
      ] },
      { topic: 'Art', questions: [
        'Do you enjoy looking at art?',
        'Did you have art lessons at school?',
        'Have you ever been to an art gallery?',
        'Do you think anyone can learn to draw?',
      ] },
    ],
    part2: {
      title: 'Describe a gift you made yourself',
      card: 'Describe a gift you made for someone yourself. You should say: what you made; who you made it for; how you made it; and explain why you decided to make it rather than buy something.'
    },
    part3: [
      'Why do handmade gifts often mean more than expensive ones?',
      'Has the tradition of giving gifts become too commercial?',
      'Do people still value traditional crafts in modern societies?',
      'What are the advantages and disadvantages of making things at home?',
      'Should schools teach practical crafts alongside academic subjects?',
      'Do you think handmade goods will become more popular in the future?',
    ],
  },
  {
    id: 'pred-52-a-noisy-place',
    part1: [
      { topic: 'Neighbours', questions: [
        'Is your neighbourhood quiet or busy?',
        'Have you ever asked a neighbour for help?',
        'Do neighbours in your country spend time together?',
        'Would you like to live somewhere with more neighbours nearby?',
      ] },
      { topic: 'Being alone', questions: [
        'Do you like spending time alone?',
        'What do you usually do when you are on your own?',
        'Do you find it easy to concentrate when there are other people around?',
        'Is it important for people to have some time to themselves?',
      ] },
    ],
    part2: {
      title: 'Describe a noisy place you have been to',
      card: 'Describe a noisy place you have been to. You should say: where this place is; when you went there; why it was so noisy; and explain how you felt about the noise.'
    },
    part3: [
      'Why is noise a growing problem in large cities?',
      'How does constant noise affect people\'s health and concentration?',
      'Should there be stricter rules about noise in residential areas?',
      'Are quiet public spaces becoming harder to find?',
      'What are the advantages and disadvantages of living in a lively area?',
      'How might cities be designed to be quieter in the future?',
    ],
  },
  {
    id: 'pred-53-a-time-you',
    part1: [
      { topic: 'Walking', questions: [
        'Do you walk much during the day?',
        'Where do you usually go for a walk?',
        'Do you prefer walking alone or with company?',
        'Is your area a good place for walking?',
      ] },
      { topic: 'Birthdays', questions: [
        'How do you usually celebrate your birthday?',
        'Do you remember your friends\' birthdays easily?',
        'Are birthdays celebrated differently for children and adults where you live?',
        'Did you enjoy birthdays more as a child?',
      ] },
    ],
    part2: {
      title: 'Describe a time you helped someone',
      card: 'Describe a time when you helped someone. You should say: who you helped; what the situation was; what you did to help; and explain how you felt after helping this person.'
    },
    part3: [
      'Are people in big cities less willing to help strangers?',
      'Should helping others be taught as part of school education?',
      'Why do some people volunteer their time for no payment?',
      'Has social media made it easier or harder to help people in need?',
      'What are the advantages and disadvantages of relying on charities rather than governments?',
      'Do you think communities will become more or less supportive in the future?',
    ],
  },
  {
    id: 'pred-54-a-photograph-you',
    part1: [
      { topic: 'Photographs', questions: [
        'Do you keep photos on your phone or print them?',
        'Who takes the most photos in your family?',
        'Do you like being photographed?',
        'Have you ever taken a photography course?',
      ] },
      { topic: 'Holidays', questions: [
        'What do you usually do on public holidays?',
        'Do you prefer holidays at home or away?',
        'How far in advance do you plan a holiday?',
        'Which holiday of the year do you enjoy most?',
      ] },
    ],
    part2: {
      title: 'Describe a photograph you like',
      card: 'Describe a photograph you like. You should say: what is in the photograph; who took it; when it was taken; and explain why you like this photograph.'
    },
    part3: [
      'How have mobile phones changed the way people take photographs?',
      'Do people take too many photographs instead of enjoying the moment?',
      'Why are old photographs important to families and to historians?',
      'Can a photograph tell the truth about an event?',
      'What are the advantages and disadvantages of sharing photographs online?',
      'How might people store and view their photographs in the future?',
    ],
  },
  {
    id: 'pred-55-a-plant-or',
    part1: [
      { topic: 'Plants', questions: [
        'Do you have any plants at home?',
        'Did you learn about plants at school?',
        'Would you like to grow your own vegetables?',
        'Do you think having plants indoors makes a difference?',
      ] },
      { topic: 'Rain', questions: [
        'Does it rain much where you live?',
        'Do you like rainy days?',
        'What do you usually do when it rains?',
        'Do you always carry an umbrella in the rainy season?',
      ] },
    ],
    part2: {
      title: 'Describe a plant or tree you like',
      card: 'Describe a plant or tree you like. You should say: what it is; where you have seen it; what it looks like; and explain why you like this plant or tree.'
    },
    part3: [
      'Why is it important for cities to have trees and green spaces?',
      'Should people be encouraged to grow some of their own food?',
      'How has the way people use land changed over the last century?',
      'What are the advantages and disadvantages of planting trees in urban areas?',
      'Do children today know less about nature than earlier generations?',
      'What could be done to protect forests in the coming decades?',
    ],
  },
  {
    id: 'pred-56-a-website-you',
    part1: [
      { topic: 'The internet', questions: [
        'How often do you go online during the day?',
        'Do you use the internet more for work or for entertainment?',
        'Do you trust the information you find online?',
        'Has the internet changed the way you keep in touch with people?',
      ] },
      { topic: 'Shopping', questions: [
        'What was the last thing you bought?',
        'Do you compare prices before buying something?',
        'Do you enjoy shopping for clothes?',
        'Do you usually shop in the same places?',
      ] },
    ],
    part2: {
      title: 'Describe a website you use often',
      card: 'Describe a website you use often. You should say: what the website is; how you found it; what you use it for; and explain why you use this website so often.'
    },
    part3: [
      'How do people decide whether a website can be trusted?',
      'Should there be more control over what is published online?',
      'Has the internet made people better informed or more confused?',
      'What are the advantages and disadvantages of getting news from websites?',
      'How has free online information affected traditional businesses?',
      'How do you think people will find information in the future?',
    ],
  },
  {
    id: 'pred-57-an-occasion-when',
    part1: [
      { topic: 'Hats', questions: [
        'Do you ever wear hats?',
        'When do people usually wear hats in your country?',
        'Did you wear hats more often as a child?',
        'Do you think hats are practical or fashionable?',
      ] },
      { topic: 'Birthdays', questions: [
        'Is your birthday an important day for you?',
        'Do people usually have parties for birthdays where you live?',
        'What kind of presents do people give on birthdays?',
        'Which birthdays are considered special in your country?',
      ] },
    ],
    part2: {
      title: 'Describe an occasion when you dressed well',
      card: 'Describe an occasion when you dressed well. You should say: what the occasion was; what you wore; who else was there; and explain why you decided to dress well for it.'
    },
    part3: [
      'Why do people dress differently for different occasions?',
      'Have dress codes at work become less formal in recent years?',
      'Do clothes affect how seriously other people take us?',
      'What are the advantages and disadvantages of school uniforms?',
      'How does the fashion industry influence what ordinary people wear?',
      'Do you think formal clothing will disappear in the future?',
    ],
  },
  {
    id: 'pred-58-a-rule-you',
    part1: [
      { topic: 'Work or study', questions: [
        'Are there many rules where you work or study?',
        'Do you prefer working in the morning or in the afternoon?',
        'Do you work better alone or with other people?',
        'What would make your working day better?',
      ] },
      { topic: 'Transport', questions: [
        'How do you get to work or school?',
        'How long does the journey take?',
        'Do you ever get stuck in traffic?',
        'Would you like to learn to drive, or do you drive already?',
      ] },
    ],
    part2: {
      title: 'Describe a rule you disagree with',
      card: 'Describe a rule you do not agree with. You should say: what the rule is; where it applies; why the rule exists; and explain why you disagree with it.'
    },
    part3: [
      'Why are rules necessary in schools and workplaces?',
      'How should organisations decide when a rule is out of date?',
      'Is it ever acceptable to break a rule you consider unfair?',
      'Do young people today accept rules more or less readily than in the past?',
      'What are the advantages and disadvantages of having very detailed regulations?',
      'How might rules about behaviour online develop in the future?',
    ],
  },
  {
    id: 'pred-59-a-small-business',
    part1: [
      { topic: 'Food', questions: [
        'What is your favourite meal of the day?',
        'Do you often try new dishes?',
        'Do you buy food at markets or supermarkets?',
        'Has your diet changed in the last few years?',
      ] },
      { topic: 'Neighbours', questions: [
        'How long have your neighbours lived near you?',
        'Do people in your area help one another?',
        'Is it common to invite neighbours into your home?',
        'What kinds of problems can neighbours have?',
      ] },
    ],
    part2: {
      title: 'Describe a small business you know',
      card: 'Describe a small business you know. You should say: what the business is; where it is; who runs it; and explain why you think this business is interesting.'
    },
    part3: [
      'Why do many small businesses fail in their first few years?',
      'What can small businesses offer that large companies cannot?',
      'Should governments support small businesses financially?',
      'How has online selling changed opportunities for small businesses?',
      'What are the advantages and disadvantages of working for yourself?',
      'Do you think more people will start their own businesses in the future?',
    ],
  },
  {
    id: 'pred-60-a-time-you',
    part1: [
      { topic: 'Sleep', questions: [
        'What time do you usually go to bed?',
        'Do you need an alarm clock to wake up?',
        'Do you sleep well when you travel?',
        'Do you think most people get enough sleep?',
      ] },
      { topic: 'Weekends', questions: [
        'Are your weekends usually busy or relaxing?',
        'Do you meet friends at the weekend?',
        'Do you work or study at weekends?',
        'What would your ideal weekend be like?',
      ] },
    ],
    part2: {
      title: 'Describe a time you woke up early',
      card: 'Describe a time when you had to wake up very early. You should say: when this was; why you had to wake up early; what you did that morning; and explain how you felt during the rest of the day.'
    },
    part3: [
      'Why do modern lifestyles make it harder for people to sleep well?',
      'Should schools and workplaces start later in the day?',
      'How does a lack of sleep affect productivity in society?',
      'Do people work longer hours now than in the past?',
      'What are the advantages and disadvantages of flexible working hours?',
      'How might daily routines change as more people work from home?',
    ],
  },
  {
    id: 'pred-61-a-piece-of',
    part1: [
      { topic: 'Music', questions: [
        'How do you usually listen to music?',
        'Do you like the same music as your friends?',
        'Have you ever been to a live concert?',
        'Is music important in your family?',
      ] },
      { topic: 'Being alone', questions: [
        'How much time do you spend on your own each week?',
        'Do you enjoy travelling alone?',
        'Are there things you would rather do without other people?',
        'Do you think some people need more time alone than others?',
      ] },
    ],
    part2: {
      title: 'Describe a piece of music that means something to you',
      card: 'Describe a piece of music that means something to you. You should say: what the music is; when you first heard it; how often you listen to it; and explain why this piece of music means so much to you.'
    },
    part3: [
      'Why does music affect people\'s emotions so strongly?',
      'How has the way people listen to music changed in the last twenty years?',
      'Should music be a compulsory subject in schools?',
      'Does music bring people from different cultures closer together?',
      'What are the advantages and disadvantages of streaming services for musicians?',
      'Do you think traditional music will survive in the modern world?',
    ],
  },
  {
    id: 'pred-62-a-conversation-you',
    part1: [
      { topic: 'Patience', questions: [
        'Do you mind waiting in queues?',
        'What do you do to pass the time when you have to wait?',
        'Do you think people are less patient than they used to be?',
        'Is patience an important quality in a friend?',
      ] },
      { topic: 'Mobile phones', questions: [
        'How old were you when you got your first phone?',
        'Do you call people or send messages more often?',
        'How would you feel if you lost your phone?',
        'Do you turn your phone off at night?',
      ] },
    ],
    part2: {
      title: 'Describe a conversation you remember',
      card: 'Describe a conversation you remember well. You should say: who you were talking to; where the conversation took place; what it was about; and explain why you still remember this conversation.'
    },
    part3: [
      'Has technology changed the quality of everyday conversation?',
      'Why do some people find it difficult to talk to strangers?',
      'Are face-to-face discussions more effective than online ones?',
      'Should schools teach students how to argue and discuss well?',
      'What are the advantages and disadvantages of communicating mainly by text?',
      'How might the way people communicate change in the next generation?',
    ],
  },
  {
    id: 'pred-63-an-object-you',
    part1: [
      { topic: 'Keys', questions: [
        'Do you always carry your keys with you?',
        'Have you ever locked yourself out?',
        'Do you keep a spare key somewhere?',
        'Do you think we need fewer keys than we used to?',
      ] },
      { topic: 'Walking', questions: [
        'Do you enjoy walking?',
        'How far do you usually walk in a day?',
        'Do you walk more in summer or in winter?',
        'Would you walk somewhere rather than take a bus?',
      ] },
    ],
    part2: {
      title: 'Describe an object you lost',
      card: 'Describe something you lost. You should say: what you lost; when and where you lost it; what you did about it; and explain how you felt when you realised it was gone.'
    },
    part3: [
      'Why do people become attached to particular objects?',
      'Do people own more possessions than they need nowadays?',
      'How has cheap manufacturing changed attitudes to replacing things?',
      'What are the advantages and disadvantages of repairing rather than replacing?',
      'Should companies be required to make products last longer?',
      'Do you think future generations will own fewer physical things?',
    ],
  },
  {
    id: 'pred-64-a-park-or',
    part1: [
      { topic: 'Plants', questions: [
        'Are there many trees or gardens near your home?',
        'Would you like to have a garden?',
        'Do people in your country give plants as gifts?',
        'Do you find it relaxing to look after plants?',
      ] },
      { topic: 'Weather', questions: [
        'What is the weather like today?',
        'Which season do you enjoy most?',
        'Do you spend more time outside in good weather?',
        'Does bad weather ever change your plans?',
      ] },
    ],
    part2: {
      title: 'Describe a park or square you like',
      card: 'Describe a park or public square you like. You should say: where it is; how often you go there; what people do there; and explain why you like this place.'
    },
    part3: [
      'What role do public spaces play in city life?',
      'Should city councils spend more money on parks than on car parks?',
      'How do open spaces affect people\'s health and mood?',
      'Are public spaces used differently by different generations?',
      'What are the advantages and disadvantages of building on unused land?',
      'How should cities of the future balance housing and green space?',
    ],
  },
  {
    id: 'pred-65-a-food-you',
    part1: [
      { topic: 'Food', questions: [
        'Do you like cooking?',
        'What food did you eat most often as a child?',
        'Are there any foods you refuse to eat?',
        'Do you eat at the same time every day?',
      ] },
      { topic: 'Colours', questions: [
        'Which colours do you have most of at home?',
        'Do you think colour matters when buying clothes?',
        'Were you taught about colours in art lessons?',
        'Do people in your country prefer bright or plain colours?',
      ] },
    ],
    part2: {
      title: 'Describe a food you refused to eat as a child',
      card: 'Describe a food you refused to eat when you were a child. You should say: what the food was; who tried to make you eat it; why you did not like it; and explain whether you eat it now.'
    },
    part3: [
      'Why are children often unwilling to try unfamiliar food?',
      'How have eating habits changed between generations?',
      'Should schools be responsible for teaching children about nutrition?',
      'What are the advantages and disadvantages of imported food?',
      'Does advertising influence what children want to eat?',
      'How might the food people eat change over the next fifty years?',
    ],
  },
  {
    id: 'pred-66-a-person-who',
    part1: [
      { topic: 'Work or study', questions: [
        'What subject or job are you involved in at the moment?',
        'Who helped you most when you started?',
        'Do you prefer studying in the library or at home?',
        'What would you like to be doing in five years?',
      ] },
      { topic: 'Art', questions: [
        'Do you ever draw or paint?',
        'Is art popular among people you know?',
        'Do you think children should study art at school?',
        'Have you ever bought a picture for your home?',
      ] },
    ],
    part2: {
      title: 'Describe a person who taught you something',
      card: 'Describe a person who taught you something useful. You should say: who the person is; what they taught you; how they taught you; and explain why this was useful for you.'
    },
    part3: [
      'What makes someone a good teacher?',
      'Are teachers respected as much today as they were in the past?',
      'Can people learn as effectively from online lessons as from a teacher in a classroom?',
      'Should everyone be expected to keep learning throughout their lives?',
      'What are the advantages and disadvantages of very large classes?',
      'How might the role of teachers change as technology develops?',
    ],
  },
  {
    id: 'pred-67-a-time-you',
    part1: [
      { topic: 'Hometown', questions: [
        'How long have you lived in your hometown?',
        'What do visitors usually see there?',
        'Is it a good place for young families?',
        'Has anything changed there recently?',
      ] },
      { topic: 'The internet', questions: [
        'Which websites or apps do you use every day?',
        'Do you read the news online?',
        'Do you think children should have limits on internet use?',
        'Do you ever spend a whole day offline?',
      ] },
    ],
    part2: {
      title: 'Describe a time you changed your mind about something',
      card: 'Describe a time when you changed your mind about something. You should say: what you originally thought; what made you change your mind; how long it took; and explain how you feel about it now.'
    },
    part3: [
      'Why do people find it hard to admit they were wrong?',
      'How do the opinions of friends and family shape what we believe?',
      'Has the internet made people more or less open to other views?',
      'Should politicians be criticised for changing their position?',
      'What are the advantages and disadvantages of strong personal opinions?',
      'Do you think societies change their attitudes faster now than in the past?',
    ],
  },
  {
    id: 'pred-68-a-machine-you',
    part1: [
      { topic: 'Sleep', questions: [
        'Do you find it easy to fall asleep?',
        'Do you use your phone before going to bed?',
        'Is it quiet where you sleep?',
        'Do you think naps are a good idea?',
      ] },
      { topic: 'Food', questions: [
        'Who usually prepares meals in your home?',
        'Do you use many kitchen appliances?',
        'Do you eat out often?',
        'What food would you like to learn to cook?',
      ] },
    ],
    part2: {
      title: 'Describe a machine you use every day',
      card: 'Describe a machine you use every day. You should say: what the machine is; when you started using it; what you use it for; and explain how your day would be different without it.'
    },
    part3: [
      'How have household machines changed family life?',
      'Have machines given people more free time than they had in the past?',
      'Which jobs are most likely to be done by machines in the future?',
      'Should workers be retrained when machines replace their jobs?',
      'What are the advantages and disadvantages of automation in factories?',
      'Can machines ever replace work that requires human judgement?',
    ],
  },
  {
    id: 'pred-69-a-long-walk',
    part1: [
      { topic: 'Walking', questions: [
        'Do you walk to many places?',
        'Is walking a popular activity in your country?',
        'Do you listen to anything while walking?',
        'Do you think walking is good exercise?',
      ] },
      { topic: 'Weather', questions: [
        'Do you prefer dry weather or wet weather?',
        'How does the weather change through the year where you live?',
        'Do you enjoy being outside in winter?',
        'Do weather forecasts influence your plans?',
      ] },
    ],
    part2: {
      title: 'Describe a long walk you took',
      card: 'Describe a long walk you took. You should say: where you walked; who you were with; how long it took; and explain how you felt at the end of the walk.'
    },
    part3: [
      'Why do many people take less exercise than they used to?',
      'Should cities be designed so that people can walk everywhere?',
      'How does regular exercise affect a country\'s health costs?',
      'Are outdoor activities losing popularity among young people?',
      'What are the advantages and disadvantages of exercising in a gym?',
      'How might attitudes to physical activity change in the future?',
    ],
  },
  {
    id: 'pred-70-a-piece-of',
    part1: [
      { topic: 'Patience', questions: [
        'Do you get impatient when things take a long time?',
        'Are you patient when you are learning something new?',
        'Do you think older people are more patient?',
        'How do you stay calm when you are in a hurry?',
      ] },
      { topic: 'Holidays', questions: [
        'How many days of holiday do you get each year?',
        'Where did you go on your last holiday?',
        'Do you prefer short breaks or long holidays?',
        'Do you plan your holidays carefully?',
      ] },
    ],
    part2: {
      title: 'Describe a piece of good advice you received',
      card: 'Describe a piece of good advice you received. You should say: who gave you the advice; when you received it; what the advice was; and explain why you think it was good advice.'
    },
    part3: [
      'Why do people often ignore advice even when it is good?',
      'Is advice from experience more valuable than advice from books?',
      'Should people rely on professionals for advice about money and health?',
      'How has the internet changed where people look for advice?',
      'What are the advantages and disadvantages of giving advice to friends?',
      'Do you think younger generations will seek advice differently?',
    ],
  },
  {
    id: 'pred-71-a-team-you',
    part1: [
      { topic: 'Weekends', questions: [
        'How do you usually spend Saturday?',
        'Do you play any sport at the weekend?',
        'Do you see your family at weekends?',
        'Do you ever work at the weekend?',
      ] },
      { topic: 'Music', questions: [
        'Do you play a musical instrument?',
        'What music do you listen to when you want to relax?',
        'Do you discover new music often?',
        'Do you enjoy music from other countries?',
      ] },
    ],
    part2: {
      title: 'Describe a team you were part of',
      card: 'Describe a team you were part of. You should say: what the team was for; who else was in it; what your role was; and explain what you learned from being part of this team.'
    },
    part3: [
      'What qualities make a team work well together?',
      'Is teamwork valued more in some cultures than in others?',
      'Should schools give more group work than individual work?',
      'How do organisations manage disagreement within a team?',
      'What are the advantages and disadvantages of working in a large group?',
      'How has remote working changed the way teams cooperate?',
    ],
  },
  {
    id: 'pred-72-a-place-that',
    part1: [
      { topic: 'Transport', questions: [
        'What is the most convenient way to travel in your city?',
        'Do you enjoy travelling by bus?',
        'Is traffic a problem where you live?',
        'How could transport in your area be improved?',
      ] },
      { topic: 'Shopping', questions: [
        'How often do you go shopping?',
        'Do you prefer large shops or small ones?',
        'Do you shop at the same time each week?',
        'Do you ever buy things you did not plan to buy?',
      ] },
    ],
    part2: {
      title: 'Describe a place that was too crowded',
      card: 'Describe a place you visited that was too crowded. You should say: where the place was; why you went there; why it was so crowded; and explain how you felt about being there.'
    },
    part3: [
      'Why do more and more people want to live in big cities?',
      'What problems does overcrowding cause in urban areas?',
      'Should popular tourist sites limit the number of visitors?',
      'How can public transport reduce crowding in city centres?',
      'What are the advantages and disadvantages of living in a densely populated area?',
      'Do you think cities will keep growing in the coming decades?',
    ],
  },
  {
    id: 'pred-73-a-letter-or',
    part1: [
      { topic: 'Handwriting', questions: [
        'Do you like your handwriting?',
        'When did you last write a letter by hand?',
        'Do you take notes with a pen or a keyboard?',
        'Do you think handwriting still matters today?',
      ] },
      { topic: 'Gifts', questions: [
        'What was the last gift you received?',
        'Do you keep the gifts people give you?',
        'Is it better to give a useful gift or a surprising one?',
        'Do people in your country give gifts to teachers or colleagues?',
      ] },
    ],
    part2: {
      title: 'Describe a letter or message you kept',
      card: 'Describe a letter or message you have kept. You should say: who sent it to you; when you received it; what it said; and explain why you decided to keep it.'
    },
    part3: [
      'Why do people keep letters and messages for many years?',
      'Has writing by hand become less important than it used to be?',
      'Will digital messages be as valuable to historians as old letters?',
      'How has instant messaging changed the way people express feelings?',
      'What are the advantages and disadvantages of communicating in writing rather than speaking?',
      'Do you think handwritten letters will disappear completely?',
    ],
  },
  {
    id: 'pred-74-a-habit-you',
    part1: [
      { topic: 'Mobile phones', questions: [
        'How much time do you spend on your phone each day?',
        'Which app do you use most?',
        'Do you take your phone everywhere with you?',
        'Have phones changed the way you meet friends?',
      ] },
      { topic: 'Food', questions: [
        'Do you eat breakfast every morning?',
        'Do you snack between meals?',
        'Do you think your diet is healthy?',
        'Would you like to change anything about the way you eat?',
      ] },
    ],
    part2: {
      title: 'Describe a habit you would like to break',
      card: 'Describe a habit you would like to break. You should say: what the habit is; how long you have had it; why you want to stop; and explain how difficult you think it will be to change.'
    },
    part3: [
      'Why are bad habits so difficult to change?',
      'At what age are habits most easily formed?',
      'Should governments try to influence unhealthy habits in the population?',
      'How do the people around us affect the habits we develop?',
      'What are the advantages and disadvantages of having a strict daily routine?',
      'Do you think modern life encourages worse habits than in the past?',
    ],
  },
  {
    id: 'pred-75-a-talent-in',
    part1: [
      { topic: 'Art', questions: [
        'Do you like visiting museums or galleries?',
        'Is there any art in your home?',
        'Did you enjoy art classes when you were younger?',
        'Do you think art is important for a city?',
      ] },
      { topic: 'Music', questions: [
        'Did anyone in your family play music when you were a child?',
        'Do you sing along to music?',
        'What kind of music do you dislike?',
        'Do you think children should learn an instrument?',
      ] },
    ],
    part2: {
      title: 'Describe a talent in your family',
      card: 'Describe a talent that someone in your family has. You should say: who this person is; what the talent is; how they developed it; and explain what you think about this talent.'
    },
    part3: [
      'Are people born with talent or do they develop it through practice?',
      'Should schools identify talented children at an early age?',
      'Why do some talented people never become successful?',
      'How much do families influence the abilities children develop?',
      'What are the advantages and disadvantages of specialising in one thing very young?',
      'How could societies do more to support talented young people?',
    ],
  },
  {
    id: 'pred-76-a-building-you',
    part1: [
      { topic: 'Hometown', questions: [
        'What is your hometown known for?',
        'Are the buildings there mostly old or new?',
        'Do you know the history of your hometown?',
        'Would you recommend it to a visitor?',
      ] },
      { topic: 'Colours', questions: [
        'What colour is your home painted?',
        'Do you think colour is important in public buildings?',
        'Have your favourite colours changed over time?',
        'Do certain colours have special meanings in your country?',
      ] },
    ],
    part2: {
      title: 'Describe a building you find ugly',
      card: 'Describe a building you think is ugly. You should say: where the building is; what it is used for; what it looks like; and explain why you do not like the way it looks.'
    },
    part3: [
      'Who should decide what new buildings in a city look like?',
      'Why do people disagree so much about modern architecture?',
      'Should old buildings be protected even when they are not beautiful?',
      'How do the buildings around us affect the way we feel?',
      'What are the advantages and disadvantages of building tall towers in cities?',
      'How might architecture change as cities become more crowded?',
    ],
  },
  {
    id: 'pred-77-a-moment-you',
    part1: [
      { topic: 'Birthdays', questions: [
        'Do you celebrate birthdays with a big group or a small one?',
        'What is the best birthday you can remember?',
        'Do you send birthday messages to people?',
        'Are birthday celebrations expensive in your country?',
      ] },
      { topic: 'Neighbours', questions: [
        'Do you say hello to your neighbours?',
        'Have your neighbours ever helped you with something?',
        'Is it easy to get to know new neighbours?',
        'Do you think neighbours are less close than they used to be?',
      ] },
    ],
    part2: {
      title: 'Describe a moment you felt proud of someone else',
      card: 'Describe a time when you felt proud of someone else. You should say: who the person was; what they achieved; how you found out about it; and explain why you felt proud of them.'
    },
    part3: [
      'Why is it important to praise other people\'s achievements?',
      'Do parents put too much pressure on children to succeed?',
      'How do societies decide which achievements deserve recognition?',
      'Are public awards and prizes a fair way of rewarding people?',
      'What are the advantages and disadvantages of competition between students?',
      'Do you think ideas of success will change in the future?',
    ],
  },
  {
    id: 'pred-78-a-season-you',
    part1: [
      { topic: 'Rain', questions: [
        'Do you mind walking in the rain?',
        'Is there a rainy season where you live?',
        'Do you think rain affects people\'s mood?',
        'What do children usually do on rainy days?',
      ] },
      { topic: 'Holidays', questions: [
        'Do you take holidays at the same time each year?',
        'Do you prefer the mountains or the sea?',
        'Who do you usually go on holiday with?',
        'What do you like to do on the first day of a holiday?',
      ] },
    ],
    part2: {
      title: 'Describe a season you like',
      card: 'Describe a season of the year you like. You should say: which season it is; what the weather is like then; what you usually do in that season; and explain why you like this season best.'
    },
    part3: [
      'How does the climate of a country shape the way people live?',
      'Have the seasons become less predictable in recent years?',
      'Which industries are most affected by the weather?',
      'Should people change their habits because of a changing climate?',
      'What are the advantages and disadvantages of living in a country with mild weather all year?',
      'How might people adapt to more extreme weather in the future?',
    ],
  },
  {
    id: 'pred-79-a-problem-you',
    part1: [
      { topic: 'Shopping', questions: [
        'Do you look for special offers when you shop?',
        'Do you buy things second hand?',
        'How do you decide whether something is worth the price?',
        'Do you enjoy shopping in markets?',
      ] },
      { topic: 'Maths', questions: [
        'Do you find it easy to work out prices in your head?',
        'Did you like arithmetic at school?',
        'Do you keep track of what you spend?',
        'Do you think everyone needs to be good with numbers?',
      ] },
    ],
    part2: {
      title: 'Describe a problem you solved cheaply',
      card: 'Describe a problem you solved without spending much money. You should say: what the problem was; how you found a solution; what you did; and explain why you are pleased with the way you solved it.'
    },
    part3: [
      'Why do people often assume that expensive solutions are better?',
      'Is the ability to repair things being lost in modern societies?',
      'How do people learn to manage money sensibly?',
      'Should schools teach students about personal finance?',
      'What are the advantages and disadvantages of buying cheap products?',
      'Do you think people will consume less in the future?',
    ],
  },
  {
    id: 'pred-80-an-old-thing',
    part1: [
      { topic: 'Photographs', questions: [
        'Are there many photographs on the walls of your home?',
        'Do you have photographs of your grandparents?',
        'Do you ever show your photos to other people?',
        'Would you like to learn more about photography?',
      ] },
      { topic: 'Gifts', questions: [
        'Have you ever been given something very old?',
        'Do you think a gift should be expensive?',
        'Do you wrap the gifts you give?',
        'What is a suitable gift for someone moving to a new home?',
      ] },
    ],
    part2: {
      title: 'Describe an old thing your family keeps',
      card: 'Describe an old object that your family has kept for a long time. You should say: what the object is; how long your family has had it; where it is kept; and explain why your family has kept it for so long.'
    },
    part3: [
      'Why do families pass objects from one generation to the next?',
      'Are older objects usually better made than modern ones?',
      'What can everyday objects tell us about how people once lived?',
      'Should museums collect ordinary items as well as valuable ones?',
      'What are the advantages and disadvantages of keeping many old possessions?',
      'Will future generations have physical objects to inherit?',
    ],
  },
];

export function randomMockSet(): MockSet | null {
  if (!MOCK_SETS.length) return null;
  return MOCK_SETS[Math.floor(Math.random() * MOCK_SETS.length)];
}

/* ── Predicted sets · 1–9 September ─────────────────────────────────────
   Ten full sittings built from the month's predicted topics (Part 1 topic
   lists, Part 2 cue cards and their Part 3 questions). Each set pairs one
   "always in use" Part 1 topic with one predicted topic, then the cue card
   and its discussion. These sit in the mock library as named tests, so a
   learner can pick the card they want to practise rather than draw at
   random; the random full mock still draws from MOCK_SETS. */
export interface PredictedSet extends MockSet { title: string; series: string; topics: string[] }

export const PREDICTED_SERIES = "Predicted · 1–9 Sep";

export const PREDICTED_SETS: PredictedSet[] = [
  {
    id: 'p-course', title: 'A course that impressed you', series: PREDICTED_SERIES, topics: ['Work & Studies', 'Teachers'],
    part1: [
      { topic: 'Work & Studies', questions: [
        'Do you work or are you a student?',
        'Why did you choose that job or subject?',
        'Is there anything you dislike about your job or studies?',
        'What was your dream job when you were young?' ] },
      { topic: 'Teachers', questions: [
        'Would you like to be a teacher?',
        'Did or do you have a favourite teacher?',
        'How does this teacher help you?',
        'Do you think you could be a teacher?' ] },
    ],
    part2: {
      title: 'Describe a course that impressed you',
      card: 'Describe a course that impressed you. You should say: what the course was about; where you took the course; what you did during the course; and explain why it impressed you.'
    },
    part3: [
      'What kinds of courses are most popular among young people?',
      'Do people learn better in a classroom or online?',
      'Why do some people keep studying after they start working?',
      'Should employers pay for the courses their staff take?',
    ],
  },
  {
    id: 'p-crowded', title: 'A time you went to a crowded place', series: PREDICTED_SERIES, topics: ['Hometown', 'Street Markets'],
    part1: [
      { topic: 'Hometown', questions: [
        'Please describe your hometown a little.',
        'Do you like your hometown?',
        'Is that a big city or a small place?',
        'Has your hometown changed much in recent years?' ] },
      { topic: 'Street Markets', questions: [
        'What do street markets sell?',
        'Are there many street markets in your country?',
        'What is the difference between street markets and supermarkets?',
        'Do you prefer shopping in a shopping mall or at a street market?' ] },
    ],
    part2: {
      title: 'Describe a time you went to a crowded place',
      card: 'Describe a time you went to a crowded place. You should say: what place it was; when you went there and who you went with; what people do there; and explain why you liked or disliked it.'
    },
    part3: [
      'What kinds of places are usually crowded in your country?',
      'Why do some people dislike noisy environments?',
      'How can cities reduce noise in public places?',
      'Do people behave differently in a crowd?',
    ],
  },
  {
    id: 'p-service', title: 'An occasion when you received good service', series: PREDICTED_SERIES, topics: ['Shopping', 'Shoes'],
    part1: [
      { topic: 'Shopping', questions: [
        'Do you like shopping?',
        'How often do you go shopping?',
        'Do you compare prices when you shop?',
        'Is it difficult for you to make choices when you shop?' ] },
      { topic: 'Shoes', questions: [
        'How often do you buy shoes?',
        'Have you ever bought shoes online?',
        'Do you like to wear shoes that are comfortable or good-looking?',
        'Why do some people have too many shoes?' ] },
    ],
    part2: {
      title: 'Describe an occasion when you received good service',
      card: 'Describe an occasion when you received good service. You should say: what company or business it was; what the service was and who helped you; where you received this good service; and explain why you think it was good service.'
    },
    part3: [
      'What makes customer service good or bad?',
      'Are customers today more demanding than in the past?',
      'Should companies train staff to deal with difficult customers?',
      'Is good service more important in a small shop or a large company?',
    ],
  },
  {
    id: 'p-saved', title: 'Something you saved money to buy', series: PREDICTED_SERIES, topics: ['Home & Decoration', 'Watches'],
    part1: [
      { topic: 'Home & Decoration', questions: [
        'Can you describe the place where you live?',
        'What do you like about your flat or house?',
        'What colour would you choose to paint the walls of your room?',
        'What can you see from the windows where you live?' ] },
      { topic: 'Watches', questions: [
        'Do you like to wear watches?',
        'Do you think a watch is important for you?',
        'Have you ever received a watch as a gift?',
        'Why do people like expensive watches?' ] },
    ],
    part2: {
      title: 'Describe something you saved money to buy',
      card: 'Describe something you saved money to buy. You should say: what it was; how long it took you to save enough money; why you wanted to buy it; and explain how you felt when you bought it.'
    },
    part3: [
      'Do people often buy more than they expected?',
      'What do young people usually spend their money on?',
      'Do you think it is important to save money? Why?',
      'Should children be taught to save money at school?',
    ],
  },
  {
    id: 'p-skill', title: 'A person who taught you a skill in childhood', series: PREDICTED_SERIES, topics: ['Work & Studies', 'Computers & Tablets'],
    part1: [
      { topic: 'Work & Studies', questions: [
        'Do you work or are you a student?',
        'What do you like about your studies or your job?',
        'What do you dislike about your studies or your job?',
        'Have you changed your mind about your dream job?' ] },
      { topic: 'Computers & Tablets', questions: [
        'Who taught you how to use a computer?',
        'When was the first time you used a computer?',
        'What do you usually use your computer for?',
        'What kinds of computers are popular in your country?' ] },
    ],
    part2: {
      title: 'Describe a person who taught you a skill in childhood',
      card: 'Describe a person who taught you a skill when you were a child. You should say: who the person was; what skill they taught you; how they taught you; and explain why you think it is important.'
    },
    part3: [
      'What skills should children learn when they are young?',
      'Is it better to learn a skill from a parent or a teacher?',
      'Do people still value traditional skills nowadays?',
      'Can adults learn new skills as easily as children?',
    ],
  },
  {
    id: 'p-city', title: 'A city you have been to and want to visit again', series: PREDICTED_SERIES, topics: ['Hometown', 'Travelling'],
    part1: [
      { topic: 'Hometown', questions: [
        'Please describe your hometown a little.',
        'Is that a big city or a small place?',
        'Do you like your hometown?',
        'Would you like to live there in the future?' ] },
      { topic: 'Travelling', questions: [
        'Do you like travelling?',
        'Do you like travelling long distances?',
        'Would you like to travel long distances more often in the future?',
        'Do you often travel by plane?' ] },
    ],
    part2: {
      title: "Describe a city you've been to and want to visit again",
      card: "Describe a city you've been to and want to visit again. You should say: what city it was; when you went there; what you did there; and explain why you liked it."
    },
    part3: [
      'Do you prefer to live in the city or in the countryside?',
      'Are modern cities more suitable for young or old people?',
      'What changes usually take place in cities and towns?',
      'What makes people want to return to a place?',
    ],
  },
  {
    id: 'p-gift', title: "A gift you'd like to buy for a friend", series: PREDICTED_SERIES, topics: ['Collecting Things', 'Clothes'],
    part1: [
      { topic: 'Collecting Things', questions: [
        'Do you collect things?',
        'What items are considered collectibles in your country?',
        'Why do people like collecting?',
        'What are the benefits of collecting?' ] },
      { topic: 'Clothes', questions: [
        'What kind of clothes do you like to wear?',
        'Do you usually wear T-shirts?',
        'Do you wear the same style of clothes on weekdays and weekends?',
        'What kind of clothes do you never wear?' ] },
    ],
    part2: {
      title: "Describe a gift you'd like to buy for a friend",
      card: "Describe a gift you'd like to buy for a friend. You should say: what gift you want to buy; who you'd like to give it to; why you want to buy a gift; and explain why you've chosen that gift."
    },
    part3: [
      'Why is it sometimes difficult to choose a gift for someone?',
      'Is the price of a gift important?',
      'When do people normally send gifts to others?',
      'Do people give different gifts today from those of the past?',
    ],
  },
  {
    id: 'p-freetime', title: "A place you'd like to visit in your free time", series: PREDICTED_SERIES, topics: ['Parks', 'Outer Space & Stars'],
    part1: [
      { topic: 'Parks', questions: [
        'Do you like to go to parks?',
        'When was the last time you went to the park?',
        'Do people in your country often go to parks?',
        'What do people usually do in parks?' ] },
      { topic: 'Outer Space & Stars', questions: [
        'Do you want to travel in outer space?',
        'Are you interested in films about outer space and stars?',
        'Do you think it is necessary to see other planets?',
        'Is it important to study stars?' ] },
    ],
    part2: {
      title: "Describe a place you'd like to visit in your free time",
      card: "Describe a place you'd like to visit in your free time. You should say: where it is; what you will do there; how long you will stay there; and explain why you'd like to visit it."
    },
    part3: [
      'Why do some people prefer to travel in their own country?',
      'Why do some people not like to travel abroad?',
      'Why do people choose to travel or live abroad?',
      'Has the internet changed how people choose places to visit?',
    ],
  },
  {
    id: 'p-friend', title: 'A friend from your childhood', series: PREDICTED_SERIES, topics: ['Social Media', 'Films'],
    part1: [
      { topic: 'Social Media', questions: [
        'Do you think you spend too much time on social media?',
        'What do people often do on social media?',
        'Do you use social media to keep in touch with friends?',
        'Is social media popular with older people in your country?' ] },
      { topic: 'Films', questions: [
        'What kinds of movies do you like best?',
        'How often do you go to a cinema to watch a movie?',
        'Do you like to watch movies alone or with your friends?',
        'Do you prefer foreign films or films made in your country?' ] },
    ],
    part2: {
      title: 'Describe a friend from your childhood',
      card: 'Describe a friend from your childhood. You should say: who this person is; how you met each other; what you did together; and explain why you liked him or her.'
    },
    part3: [
      'Do you still keep in touch with your friends from childhood?',
      'Has technology changed people\'s friendships? How?',
      'Will online social media replace face-to-face communication?',
      'Is it easier to make friends as a child or as an adult?',
    ],
  },
  {
    id: 'p-goal', title: 'A long-term goal you would like to achieve', series: PREDICTED_SERIES, topics: ['Dreams & Ambitions', 'Morning Routines'],
    part1: [
      { topic: 'Dreams & Ambitions', questions: [
        'What was your dream when you were a child?',
        'Are you the kind of person who sticks to dreams?',
        'Do you think you are an ambitious person?',
        'Have your ambitions changed as you have grown older?' ] },
      { topic: 'Morning Routines', questions: [
        'What is your morning routine?',
        'Do you spend your mornings doing the same things on both weekends and weekdays?',
        'Is breakfast important?',
        'Do you like to get up early?' ] },
    ],
    part2: {
      title: 'Describe a long-term goal you would like to achieve',
      card: 'Describe a long-term goal you would like to achieve. You should say: what it is; how long you have had it; how you will achieve it; and explain why you set this goal.'
    },
    part3: [
      'Why do people set goals?',
      'Why is it important for teenagers to set goals?',
      'Why should parents encourage children to have ambitions?',
      'Is it better to have one big goal or many small ones?',
    ],
  },
];

export function findMockSet(id: string | null | undefined): MockSet | null {
  if (!id) return null;
  return PREDICTED_SETS.find((s) => s.id === id) || MOCK_SETS.find((s) => s.id === id) || null;
}
