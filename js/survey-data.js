// Reader survey questions for The Tessera Files, Book 1 opening.
// Each question has a fixed id. Don't change ids after answers come in, or old answers won't line up.
// reverse: true marks a problem check where a LOW score is good. Readers never see it.
window.SURVEY = {
 "order": [
  "about",
  "every",
  "file0",
  "ch1",
  "ch2",
  "ch3",
  "ch4",
  "ch5",
  "ch6",
  "ch7",
  "final"
 ],
 "sections": {
  "about": {
   "id": "about",
   "title": "About You",
   "qs": [
    {
     "text": "Who is answering?",
     "type": "choice",
     "options": [
      "A kid reader",
      "A parent",
      "A teacher",
      "Other"
     ],
     "id": "about_q01"
    },
    {
     "text": "How old are you?",
     "type": "choice",
     "options": [
      "10 or younger",
      "11",
      "12",
      "13",
      "14",
      "15 or older",
      "Adult"
     ],
     "id": "about_q02"
    },
    {
     "text": "What grade are you in?",
     "type": "choice",
     "options": [
      "5th or lower",
      "6th",
      "7th",
      "8th",
      "9th or higher",
      "Not in school"
     ],
     "id": "about_q03"
    },
    {
     "text": "How often do you read for fun?",
     "type": "choice",
     "options": [
      "Almost every day",
      "A few times a week",
      "Sometimes",
      "Almost never"
     ],
     "id": "about_q04"
    },
    {
     "text": "How are you reading this book?",
     "type": "choice",
     "options": [
      "On paper",
      "On a screen",
      "Listening",
      "Someone is reading it to me"
     ],
     "id": "about_q05"
    },
    {
     "text": "Are you reading it on your own or with someone?",
     "type": "choice",
     "options": [
      "On my own",
      "With a parent",
      "With a class",
      "With friends"
     ],
     "id": "about_q06"
    },
    {
     "text": "What kinds of books do you like?",
     "type": "multi",
     "options": [
      "Mystery",
      "Adventure",
      "Science fiction",
      "Fantasy",
      "Funny",
      "Sports",
      "Realistic",
      "Graphic novels"
     ],
     "id": "about_q07"
    },
    {
     "text": "How much do you like science?",
     "type": "choice",
     "options": [
      "Not at all",
      "A little",
      "Somewhat",
      "A lot",
      "It's my favorite"
     ],
     "id": "about_q08"
    },
    {
     "text": "Have you ever been to a summer camp?",
     "type": "choice",
     "options": [
      "Yes",
      "No"
     ],
     "id": "about_q09"
    },
    {
     "text": "I usually finish the books I start.",
     "type": "rating",
     "id": "about_q10"
    }
   ]
  },
  "every": {
   "id": "every",
   "title": "Every chapter",
   "qs": [
    {
     "text": "I wanted to keep reading.",
     "type": "rating",
     "id": "every_q01"
    },
    {
     "text": "I understood what was happening.",
     "type": "rating",
     "id": "every_q02"
    },
    {
     "text": "I could picture where the characters were.",
     "type": "rating",
     "id": "every_q03"
    },
    {
     "text": "This chapter was funny.",
     "type": "rating",
     "id": "every_q04"
    },
    {
     "text": "This chapter made me laugh out loud.",
     "type": "rating",
     "id": "every_q05"
    },
    {
     "text": "This chapter made me nervous.",
     "type": "rating",
     "id": "every_q06"
    },
    {
     "text": "I cared about what happened to the characters.",
     "type": "rating",
     "id": "every_q07"
    },
    {
     "text": "I liked the person telling this chapter.",
     "type": "rating",
     "id": "every_q08"
    },
    {
     "text": "This chapter felt too long.",
     "type": "rating",
     "reverse": true,
     "id": "every_q09"
    },
    {
     "text": "How did the ending make you feel?",
     "type": "choice",
     "options": [
      "Excited",
      "Curious",
      "Worried",
      "Sad",
      "Happy",
      "Nothing much"
     ],
     "id": "every_q10"
    }
   ]
  },
  "file0": {
   "id": "file0",
   "title": "File 0",
   "qs": [
    {
     "text": "I wanted to know who was writing it.",
     "type": "rating",
     "id": "file0_q01"
    },
    {
     "text": "The writer seems kind.",
     "type": "rating",
     "id": "file0_q02"
    },
    {
     "text": "The writer seems a little scary.",
     "type": "rating",
     "id": "file0_q03"
    },
    {
     "text": "I was curious about the planet.",
     "type": "rating",
     "id": "file0_q04"
    },
    {
     "text": "I believe the planet is real.",
     "type": "rating",
     "id": "file0_q05"
    },
    {
     "text": "I wanted to know why five essays were chosen.",
     "type": "rating",
     "id": "file0_q06"
    },
    {
     "text": "I wanted to read the five essays.",
     "type": "rating",
     "id": "file0_q07"
    },
    {
     "text": "I wanted to know why one application was set aside by itself.",
     "type": "rating",
     "id": "file0_q08"
    },
    {
     "text": "I'd want my essay chosen.",
     "type": "rating",
     "id": "file0_q09"
    },
    {
     "text": "I liked the eagle mug detail.",
     "type": "rating",
     "id": "file0_q10"
    },
    {
     "text": "The last line made me curious.",
     "type": "rating",
     "id": "file0_q11"
    },
    {
     "text": "The file was confusing.",
     "type": "rating",
     "reverse": true,
     "id": "file0_q12"
    },
    {
     "text": "What do you think the camp is really for?",
     "type": "choice",
     "options": [
      "Summer fun",
      "A science contest",
      "Something secret",
      "Not sure"
     ],
     "id": "file0_q13"
    },
    {
     "text": "Would you apply to Camp Apogee?",
     "type": "choice",
     "options": [
      "Yes",
      "Maybe",
      "No"
     ],
     "id": "file0_q14"
    }
   ]
  },
  "ch1": {
   "id": "ch1",
   "title": "Chapter 1",
   "qs": [
    {
     "text": "Makayla seems like someone my age.",
     "type": "rating",
     "id": "ch1_q01"
    },
    {
     "text": "I wanted Makayla to do well.",
     "type": "rating",
     "id": "ch1_q02"
    },
    {
     "text": "I was worried when Makayla couldn't find her name.",
     "type": "rating",
     "id": "ch1_q03"
    },
    {
     "text": "It seemed unfair that some kids got special treatment.",
     "type": "rating",
     "id": "ch1_q04"
    },
    {
     "text": "I understood how certain sounds bother Makayla.",
     "type": "rating",
     "id": "ch1_q05"
    },
    {
     "text": "Pretzel Man was funny.",
     "type": "rating",
     "id": "ch1_q06"
    },
    {
     "text": "I liked the six-wheeled rover.",
     "type": "rating",
     "id": "ch1_q07"
    },
    {
     "text": "I wanted to know more about Makayla's flying.",
     "type": "rating",
     "id": "ch1_q08"
    },
    {
     "text": "I'd want to fly a glider.",
     "type": "rating",
     "id": "ch1_q09"
    },
    {
     "text": "I understood why flying alone matters to Makayla.",
     "type": "rating",
     "id": "ch1_q10"
    },
    {
     "text": "I liked Makayla's mom.",
     "type": "rating",
     "id": "ch1_q11"
    },
    {
     "text": "Makayla's family seems close.",
     "type": "rating",
     "id": "ch1_q12"
    },
    {
     "text": "The camp seemed like a cool place.",
     "type": "rating",
     "id": "ch1_q13"
    },
    {
     "text": "I'd want to see the Engineering Center.",
     "type": "rating",
     "id": "ch1_q14"
    },
    {
     "text": "I'd want to stay in Cabin Seven.",
     "type": "rating",
     "id": "ch1_q15"
    },
    {
     "text": "How does Makayla feel about camp by the end?",
     "type": "choice",
     "options": [
      "Excited",
      "Nervous",
      "Both",
      "Not sure"
     ],
     "id": "ch1_q16"
    },
    {
     "text": "Which part of camp would you visit first?",
     "type": "choice",
     "options": [
      "Engineering Center",
      "Lodge",
      "Cabins",
      "Satellite dish",
      "Launch field"
     ],
     "id": "ch1_q17"
    }
   ]
  },
  "ch2": {
   "id": "ch2",
   "title": "Chapter 2",
   "qs": [
    {
     "text": "I could tell right away who was telling this chapter.",
     "type": "rating",
     "id": "ch2_q01"
    },
    {
     "text": "Gus is funny.",
     "type": "rating",
     "id": "ch2_q02"
    },
    {
     "text": "Kat stealing Mateo's sunglasses was funny.",
     "type": "rating",
     "id": "ch2_q03"
    },
    {
     "text": "I liked Mateo's messages with his family and neighbors.",
     "type": "rating",
     "id": "ch2_q04"
    },
    {
     "text": "I liked Della and Arthur.",
     "type": "rating",
     "id": "ch2_q05"
    },
    {
     "text": "Maverick in swim goggles was funny.",
     "type": "rating",
     "id": "ch2_q06"
    },
    {
     "text": "I liked the scene with the man fixing the air conditioner.",
     "type": "rating",
     "id": "ch2_q07"
    },
    {
     "text": "Some parts felt like a science lesson.",
     "type": "rating",
     "reverse": true,
     "id": "ch2_q08"
    },
    {
     "text": "Mateo is good at noticing things.",
     "type": "rating",
     "id": "ch2_q09"
    },
    {
     "text": "I want to know more about Mateo's dad.",
     "type": "rating",
     "id": "ch2_q10"
    },
    {
     "text": "I liked how the kids met each other.",
     "type": "rating",
     "id": "ch2_q11"
    },
    {
     "text": "I could picture the five kids at the table.",
     "type": "rating",
     "id": "ch2_q12"
    },
    {
     "text": "Building a bench was a fun idea.",
     "type": "rating",
     "id": "ch2_q13"
    },
    {
     "text": "I liked the hawk scene.",
     "type": "rating",
     "id": "ch2_q14"
    },
    {
     "text": "I like Mateo so far.",
     "type": "rating",
     "id": "ch2_q15"
    },
    {
     "text": "I like Aiden so far.",
     "type": "rating",
     "id": "ch2_q16"
    },
    {
     "text": "I got nervous when I saw how many teams move on.",
     "type": "rating",
     "id": "ch2_q17"
    },
    {
     "text": "Who was the tall boy outside the Engineering Center in Chapter 1?",
     "type": "choice",
     "options": [
      "Aiden",
      "Sterling",
      "Someone else",
      "Not sure"
     ],
     "id": "ch2_q18"
    },
    {
     "text": "Who did you like meeting most?",
     "type": "choice",
     "options": [
      "Aiden",
      "Erin",
      "Gus",
      "Makayla",
      "Priya"
     ],
     "id": "ch2_q19"
    },
    {
     "text": "Who seems like the leader so far?",
     "type": "choice",
     "options": [
      "Aiden",
      "Erin",
      "Makayla",
      "Mateo",
      "Priya",
      "Nobody yet"
     ],
     "id": "ch2_q20"
    }
   ]
  },
  "ch3": {
   "id": "ch3",
   "title": "Chapter 3",
   "qs": [
    {
     "text": "The lost badge scene was funny.",
     "type": "rating",
     "id": "ch3_q01"
    },
    {
     "text": "Gerald the backpack was funny.",
     "type": "rating",
     "id": "ch3_q02"
    },
    {
     "text": "I liked the old photo Priya sketched.",
     "type": "rating",
     "id": "ch3_q03"
    },
    {
     "text": "I liked the robot that couldn't get past the counselor.",
     "type": "rating",
     "id": "ch3_q04"
    },
    {
     "text": "I liked the baking-show conversation.",
     "type": "rating",
     "id": "ch3_q05"
    },
    {
     "text": "I like Priya and Erin's friendship.",
     "type": "rating",
     "id": "ch3_q06"
    },
    {
     "text": "I understand how the competition works.",
     "type": "rating",
     "id": "ch3_q07"
    },
    {
     "text": "The Mud-Off was fun to read.",
     "type": "rating",
     "id": "ch3_q08"
    },
    {
     "text": "I could picture the Mud-Off course.",
     "type": "rating",
     "id": "ch3_q09"
    },
    {
     "text": "I'd want to do the Mud-Off.",
     "type": "rating",
     "id": "ch3_q10"
    },
    {
     "text": "Mateo falling in the replay was funny.",
     "type": "rating",
     "id": "ch3_q11"
    },
    {
     "text": "The highlight reel was fun.",
     "type": "rating",
     "id": "ch3_q12"
    },
    {
     "text": "I understood how Priya felt when the siren started.",
     "type": "rating",
     "id": "ch3_q13"
    },
    {
     "text": "I liked how Erin stayed with Priya.",
     "type": "rating",
     "id": "ch3_q14"
    },
    {
     "text": "I liked the rankings notebook.",
     "type": "rating",
     "id": "ch3_q15"
    },
    {
     "text": "I liked Nani's message.",
     "type": "rating",
     "id": "ch3_q16"
    },
    {
     "text": "Priya seems about my age.",
     "type": "rating",
     "id": "ch3_q17"
    },
    {
     "text": "Rate Dash the robot announcer.",
     "type": "stars",
     "id": "ch3_q18"
    },
    {
     "text": "Best Mud-Off moment?",
     "type": "choice",
     "options": [
      "The sponge trick",
      "Aiden's shoes",
      "Mateo's fall",
      "Gus's sponge hat",
      "Dash's comments"
     ],
     "id": "ch3_q19"
    },
    {
     "text": "Which Mud-Off obstacle would be hardest for you?",
     "type": "choice",
     "options": [
      "Mud crawl",
      "Slippery slope",
      "Sponge buckets"
     ],
     "id": "ch3_q20"
    }
   ]
  },
  "ch4": {
   "id": "ch4",
   "title": "Chapter 4",
   "qs": [
    {
     "text": "Felix is funny.",
     "type": "rating",
     "id": "ch4_q01"
    },
    {
     "text": "Felix is a good friend.",
     "type": "rating",
     "id": "ch4_q02"
    },
    {
     "text": "The backward video was funny.",
     "type": "rating",
     "id": "ch4_q03"
    },
    {
     "text": "I liked the sour candy deal.",
     "type": "rating",
     "id": "ch4_q04"
    },
    {
     "text": "Sterling talks differently from the other kids.",
     "type": "rating",
     "id": "ch4_q05"
    },
    {
     "text": "I like Sterling.",
     "type": "rating",
     "id": "ch4_q06"
    },
    {
     "text": "I was surprised by what Sterling was hiding.",
     "type": "rating",
     "id": "ch4_q07"
    },
    {
     "text": "I felt sorry for Sterling.",
     "type": "rating",
     "id": "ch4_q08"
    },
    {
     "text": "I was angry at Sterling.",
     "type": "rating",
     "id": "ch4_q09"
    },
    {
     "text": "Sterling is lonely.",
     "type": "rating",
     "id": "ch4_q10"
    },
    {
     "text": "I felt bad about Sterling's dad.",
     "type": "rating",
     "id": "ch4_q11"
    },
    {
     "text": "I liked the stargazing memory.",
     "type": "rating",
     "id": "ch4_q12"
    },
    {
     "text": "The old satellite dish was interesting.",
     "type": "rating",
     "id": "ch4_q13"
    },
    {
     "text": "I understand what Lodestone is.",
     "type": "rating",
     "id": "ch4_q14"
    },
    {
     "text": "Sterling should tell Felix.",
     "type": "rating",
     "id": "ch4_q15"
    },
    {
     "text": "Was what Sterling did cheating?",
     "type": "choice",
     "options": [
      "Yes",
      "No",
      "Kind of",
      "Not sure"
     ],
     "id": "ch4_q16"
    },
    {
     "text": "How would you describe Sterling's mom?",
     "type": "choice",
     "options": [
      "Proud",
      "Strict",
      "Caring",
      "Hard to tell"
     ],
     "id": "ch4_q17"
    },
    {
     "text": "What should Sterling do next?",
     "type": "choice",
     "options": [
      "Tell Felix",
      "Tell a counselor",
      "Keep quiet",
      "Not sure"
     ],
     "id": "ch4_q18"
    }
   ]
  },
  "ch5": {
   "id": "ch5",
   "title": "Chapter 5",
   "qs": [
    {
     "text": "I liked the radish cup.",
     "type": "rating",
     "id": "ch5_q01"
    },
    {
     "text": "Fernando the fern was funny.",
     "type": "rating",
     "id": "ch5_q02"
    },
    {
     "text": "The simulator was fun to read.",
     "type": "rating",
     "id": "ch5_q03"
    },
    {
     "text": "I understood how the simulator worked.",
     "type": "rating",
     "id": "ch5_q04"
    },
    {
     "text": "I'd want to try the Moon habitat simulator.",
     "type": "rating",
     "id": "ch5_q05"
    },
    {
     "text": "Aiden was a good leader in the simulator.",
     "type": "rating",
     "id": "ch5_q06"
    },
    {
     "text": "Aiden was bossy.",
     "type": "rating",
     "id": "ch5_q07"
    },
    {
     "text": "I noticed something about how Erin answered Aiden.",
     "type": "rating",
     "id": "ch5_q08"
    },
    {
     "text": "The ant scene was exciting.",
     "type": "rating",
     "id": "ch5_q09"
    },
    {
     "text": "Gary carrying Priya was funny.",
     "type": "rating",
     "id": "ch5_q10"
    },
    {
     "text": "I understood why Aiden wanted to save the beans.",
     "type": "rating",
     "id": "ch5_q11"
    },
    {
     "text": "Eating the ants was a smart idea.",
     "type": "rating",
     "id": "ch5_q12"
    },
    {
     "text": "I wanted Aquila to finish first.",
     "type": "rating",
     "id": "ch5_q13"
    },
    {
     "text": "I was happy everyone survived.",
     "type": "rating",
     "id": "ch5_q14"
    },
    {
     "text": "I wondered why Dr. Ellis asked who suggested eating the insects.",
     "type": "rating",
     "id": "ch5_q15"
    },
    {
     "text": "I liked Aiden and Sterling's conversation.",
     "type": "rating",
     "id": "ch5_q16"
    },
    {
     "text": "Mateo's offer to set Leo's alarms was funny.",
     "type": "rating",
     "id": "ch5_q17"
    },
    {
     "text": "Rate Gary.",
     "type": "stars",
     "id": "ch5_q18"
    },
    {
     "text": "Who had the best idea in the simulator?",
     "type": "choice",
     "options": [
      "Aiden",
      "Erin",
      "Gary",
      "Makayla",
      "Mateo",
      "Priya"
     ],
     "id": "ch5_q19"
    },
    {
     "text": "Which simulator job would you want?",
     "type": "choice",
     "options": [
      "Water",
      "Power",
      "Food",
      "Map",
      "Greenhouse"
     ],
     "id": "ch5_q20"
    },
    {
     "text": "Who should be captain right now?",
     "type": "choice",
     "options": [
      "Aiden",
      "Erin",
      "Makayla",
      "Mateo",
      "Priya"
     ],
     "id": "ch5_q21"
    }
   ]
  },
  "ch6": {
   "id": "ch6",
   "title": "Chapter 6",
   "qs": [
    {
     "text": "The slide timing was funny.",
     "type": "rating",
     "id": "ch6_q01"
    },
    {
     "text": "I felt bad for Erin on the porch.",
     "type": "rating",
     "id": "ch6_q02"
    },
    {
     "text": "Erin notices things other people miss.",
     "type": "rating",
     "id": "ch6_q03"
    },
    {
     "text": "I'd want Erin on my team.",
     "type": "rating",
     "id": "ch6_q04"
    },
    {
     "text": "I liked Erin's heart-rate notebook.",
     "type": "rating",
     "id": "ch6_q05"
    },
    {
     "text": "The yellow house with the tiny dog was funny.",
     "type": "rating",
     "id": "ch6_q06"
    },
    {
     "text": "I like Mae.",
     "type": "rating",
     "id": "ch6_q07"
    },
    {
     "text": "I liked Mae taking pulses.",
     "type": "rating",
     "id": "ch6_q08"
    },
    {
     "text": "Gus juggling oranges was funny.",
     "type": "rating",
     "id": "ch6_q09"
    },
    {
     "text": "The planet-finding demonstration was fun.",
     "type": "rating",
     "id": "ch6_q10"
    },
    {
     "text": "I understood how scientists find planets.",
     "type": "rating",
     "id": "ch6_q11"
    },
    {
     "text": "I'd want to try the planet-finding experiment.",
     "type": "rating",
     "id": "ch6_q12"
    },
    {
     "text": "I wanted Erin to raise her hand.",
     "type": "rating",
     "id": "ch6_q13"
    },
    {
     "text": "I want to know what Erin noticed.",
     "type": "rating",
     "id": "ch6_q14"
    },
    {
     "text": "Why didn't Erin ask Dr. Brooks to go back?",
     "type": "choice",
     "options": [
      "She wasn't sure",
      "She was embarrassed",
      "She didn't think it mattered",
      "Not sure"
     ],
     "id": "ch6_q15"
    },
    {
     "text": "How did Erin feel at the end of the chapter?",
     "type": "choice",
     "options": [
      "Happy",
      "Sad",
      "Curious",
      "Lonely",
      "Not sure"
     ],
     "id": "ch6_q16"
    },
    {
     "text": "Which kid would you most want as a friend?",
     "type": "choice",
     "options": [
      "Aiden",
      "Erin",
      "Felix",
      "Gus",
      "Makayla",
      "Mateo",
      "Priya",
      "Sterling"
     ],
     "id": "ch6_q17"
    }
   ]
  },
  "ch7": {
   "id": "ch7",
   "title": "Chapter 7 and Classified File 001",
   "qs": [
    {
     "text": "I liked the captain vote scene.",
     "type": "rating",
     "id": "ch7_q01"
    },
    {
     "text": "I agreed with the captain vote.",
     "type": "rating",
     "id": "ch7_q02"
    },
    {
     "text": "Makayla is ready to be captain.",
     "type": "rating",
     "id": "ch7_q03"
    },
    {
     "text": "Aiden handled the vote well.",
     "type": "rating",
     "id": "ch7_q04"
    },
    {
     "text": "I liked Pretzel Man's return.",
     "type": "rating",
     "id": "ch7_q05"
    },
    {
     "text": "I understood the first challenge.",
     "type": "rating",
     "id": "ch7_q06"
    },
    {
     "text": "The first challenge sounds fun.",
     "type": "rating",
     "id": "ch7_q07"
    },
    {
     "text": "I want to see the team build their design.",
     "type": "rating",
     "id": "ch7_q08"
    },
    {
     "text": "Someone reacted in a way that surprised me.",
     "type": "rating",
     "id": "ch7_q09"
    },
    {
     "text": "I'm excited for the competition.",
     "type": "rating",
     "id": "ch7_q10"
    },
    {
     "text": "The Classified File was exciting to read.",
     "type": "rating",
     "id": "ch7_q11"
    },
    {
     "text": "The Classified File changed how I saw something earlier.",
     "type": "rating",
     "id": "ch7_q12"
    },
    {
     "text": "Who would you have voted for as captain?",
     "type": "choice",
     "options": [
      "Aiden",
      "Erin",
      "Makayla",
      "Mateo",
      "Priya"
     ],
     "id": "ch7_q13"
    },
    {
     "text": "How does Makayla feel about being captain?",
     "type": "choice",
     "options": [
      "Happy",
      "Scared",
      "Both",
      "Not sure"
     ],
     "id": "ch7_q14"
    },
    {
     "text": "What do you think the person writing the files is looking for?",
     "type": "choice",
     "options": [
      "The smartest kids",
      "The winners",
      "Kind kids",
      "Brave kids",
      "Not sure"
     ],
     "id": "ch7_q15"
    },
    {
     "text": "How do you think Aquila will do?",
     "type": "choice",
     "options": [
      "Win the round",
      "Make the cut",
      "Get eliminated",
      "Not sure"
     ],
     "id": "ch7_q16"
    }
   ]
  },
  "final": {
   "id": "final",
   "title": "After finishing the opening",
   "qs": [
    {
     "text": "I care about all five kids.",
     "type": "rating",
     "id": "final_q01"
    },
    {
     "text": "I want Aquila to win.",
     "type": "rating",
     "id": "final_q02"
    },
    {
     "text": "I want to know who is watching the kids.",
     "type": "rating",
     "id": "final_q03"
    },
    {
     "text": "The book had the right amount of science.",
     "type": "rating",
     "id": "final_q04"
    },
    {
     "text": "The book had the right amount of humor.",
     "type": "rating",
     "id": "final_q05"
    },
    {
     "text": "I'd want to go to Camp Apogee.",
     "type": "rating",
     "id": "final_q06"
    },
    {
     "text": "I'd recommend this book to a friend.",
     "type": "rating",
     "id": "final_q07"
    },
    {
     "text": "I want to read the rest of Book 1.",
     "type": "rating",
     "id": "final_q08"
    },
    {
     "text": "I felt too old for this story at some point.",
     "type": "rating",
     "reverse": true,
     "id": "final_q09"
    },
    {
     "text": "Something felt too grown-up.",
     "type": "rating",
     "reverse": true,
     "id": "final_q10"
    },
    {
     "text": "It felt like the author was trying to teach me a lesson.",
     "type": "rating",
     "reverse": true,
     "id": "final_q11"
    },
    {
     "text": "Some characters sounded too much alike.",
     "type": "rating",
     "reverse": true,
     "id": "final_q12"
    },
    {
     "text": "How old did you think the kids were?",
     "type": "choice",
     "options": [
      "10 to 11",
      "12 to 13",
      "14",
      "15 to 16",
      "Not sure"
     ],
     "id": "final_q13"
    },
    {
     "text": "If someone told you to stop reading, which chapter would make you argue?",
     "type": "choice",
     "options": [
      "1",
      "2",
      "3",
      "4",
      "None"
     ],
     "id": "final_q14"
    },
    {
     "text": "Favorite character?",
     "type": "choice",
     "options": [
      "Aiden",
      "Erin",
      "Felix",
      "Gary",
      "Gus",
      "Makayla",
      "Mateo",
      "Priya",
      "Sterling"
     ],
     "id": "final_q15"
    },
    {
     "text": "Which character surprised you most?",
     "type": "choice",
     "options": [
      "Aiden",
      "Erin",
      "Felix",
      "Gary",
      "Gus",
      "Makayla",
      "Mateo",
      "Priya",
      "Sterling"
     ],
     "id": "final_q16"
    },
    {
     "text": "Which kid is most like you?",
     "type": "choice",
     "options": [
      "Aiden",
      "Erin",
      "Makayla",
      "Mateo",
      "Priya"
     ],
     "id": "final_q17"
    },
    {
     "text": "Favorite chapter?",
     "type": "choice",
     "options": [
      "File 0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7"
     ],
     "id": "final_q18"
    },
    {
     "text": "Which do you want more of?",
     "type": "choice",
     "options": [
      "Mystery",
      "Funny moments",
      "Competition",
      "Science",
      "Friendship"
     ],
     "id": "final_q19"
    },
    {
     "text": "The opening was:",
     "type": "choice",
     "options": [
      "Too short",
      "Just right",
      "Too long"
     ],
     "id": "final_q20"
    },
    {
     "text": "Would you read this book on your own?",
     "type": "choice",
     "options": [
      "Yes",
      "Maybe",
      "No"
     ],
     "id": "final_q21"
    }
   ]
  }
 }
};
