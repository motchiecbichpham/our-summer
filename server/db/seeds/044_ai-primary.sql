-- AI Basics, Primary (6-10): 9 lessons (docs/specs/ai-basics.md), each with its activity, learning loop and practice, in
-- English with FR and VI translations. Our own text; the units follow the chapters of "My child, the AI and I"
-- (ai4family.eu, CC BY-SA 4.0). Safe to run twice: every lesson is upserted by slug.

insert into ai_lesson (slug, level, unit, number, title, summary, goal, task, hook, big_idea, worked_example, mission, mode, minutes, activity, learning, practice, translations, status)
select x->>'slug', x->>'level', (x->>'unit')::smallint, (x->>'number')::smallint, x->>'title', x->>'summary', x->>'goal', x->>'task', x->>'hook',
       x->>'big_idea', x->>'worked_example', x->>'mission', x->>'mode', (x->>'minutes')::smallint, x->'activity',
       x->'learning', x->'practice', x->'translations', 'published'
  from jsonb_array_elements($json$[
  {
    "slug": "tool-or-friend",
    "level": "primary",
    "unit": 1,
    "number": 1,
    "mode": "sort",
    "minutes": 5,
    "worked_example": "Look: a cat 🐱 gets hungry and feels afraid, so it is alive. A talking toy 🧸 says “I’m hungry”, but it never eats. It only plays words, so it is a machine.",
    "title": "Tool or friend?",
    "summary": "Find out what is alive and what is only a clever machine.",
    "goal": "Tell living things, which can care about you, from machines that only talk.",
    "task": "Look at each card. Is it alive, or is it a machine? Put all 6 cards in the right box.",
    "hook": "A speaker tells you a joke and says good night. Does it like you?",
    "big_idea": "AI is a tool that people made. It can talk, but it has no feelings and it isn’t alive. A friend cares about you. A tool can’t.",
    "mission": "Walk around your home with a grown-up. Find 3 machines that talk or answer. For each one, say who made it do that.",
    "translations": {
      "fr": {
        "title": "Outil ou ami ?",
        "summary": "Découvre ce qui est vivant et ce qui est seulement une machine maligne.",
        "goal": "Distinguer les êtres vivants, qui peuvent tenir à toi, des machines qui ne font que parler.",
        "task": "Regarde chaque carte. Est-ce vivant ou est-ce une machine ? Range les 6 cartes dans la bonne boîte.",
        "hook": "Une enceinte te raconte une blague et te dit bonne nuit. Est-ce qu’elle t’aime ?",
        "big_idea": "L’IA est un outil fabriqué par des gens. Elle peut parler, mais elle n’a pas de sentiments et n’est pas vivante. Un ami tient à toi. Un outil ne peut pas.",
        "mission": "Fais le tour de la maison avec un adulte. Trouve 3 machines qui parlent ou répondent. Pour chacune, dis qui l’a fabriquée pour ça.",
        "worked_example": "Regarde : un chat 🐱 a faim et peut avoir peur, il est donc vivant. Un jouet qui parle 🧸 dit « J’ai faim », mais il ne mange jamais. Il répète des mots : c’est une machine."
      },
      "vi": {
        "title": "Công cụ hay bạn bè?",
        "summary": "Tìm xem cái gì có sự sống, cái gì chỉ là máy thông minh.",
        "goal": "Phân biệt cái gì có sự sống với chiếc máy chỉ biết nói.",
        "task": "Nhìn từng thẻ. Nó có sự sống hay là máy? Xếp cả 6 thẻ vào đúng hộp.",
        "hook": "Chiếc loa kể chuyện cười và chúc em ngủ ngon. Nó có quý em không?",
        "big_idea": "AI là công cụ do con người làm ra. Nó biết nói nhưng không có cảm xúc và không có sự sống. Bạn bè quan tâm đến em. Công cụ thì không.",
        "mission": "Cùng người lớn đi quanh nhà. Tìm 3 chiếc máy biết nói hoặc trả lời. Với mỗi chiếc, hãy nói ai đã làm cho nó biết như vậy.",
        "worked_example": "Xem nhé: con mèo 🐱 biết đói và biết sợ, nên nó có sự sống. Đồ chơi biết nói 🧸 nói “Tớ đói” nhưng không bao giờ ăn. Nó chỉ phát ra lời nói, nên nó là máy."
      }
    },
    "activity": {
      "mode": "sort",
      "bins": [
        {
          "id": "alive",
          "label": "Alive",
          "means": "It grows. Nobody built it.",
          "translations": {
            "fr": {
              "label": "Vivant",
              "means": "Ça grandit. Personne ne l’a construit."
            },
            "vi": {
              "label": "Có sự sống",
              "means": "Biết lớn lên. Không ai chế tạo ra."
            }
          }
        },
        {
          "id": "machine",
          "label": "A machine",
          "means": "People built it, even if it talks.",
          "translations": {
            "fr": {
              "label": "Une machine",
              "means": "Des gens l’ont construite, même si elle parle."
            },
            "vi": {
              "label": "Là máy",
              "means": "Do con người chế tạo, dù nó biết nói."
            }
          }
        }
      ],
      "cards": [
        {
          "id": "robot-vacuum",
          "emoji": "🤖",
          "bin": "machine",
          "label": "A robot that cleans the floor",
          "why": "It moves by itself, but it doesn’t eat, grow or feel.",
          "translations": {
            "fr": {
              "label": "Un robot qui nettoie le sol",
              "why": "Il bouge tout seul, mais il ne mange pas, ne grandit pas et ne ressent rien."
            },
            "vi": {
              "label": "Rô-bốt lau sàn",
              "why": "Nó tự di chuyển nhưng không ăn, không lớn và không có cảm xúc."
            }
          }
        },
        {
          "id": "grandma",
          "emoji": "👵",
          "bin": "alive",
          "label": "Grandma on a video call",
          "why": "The screen is a machine, but Grandma is a real person who loves you.",
          "translations": {
            "fr": {
              "label": "Mamie en appel vidéo",
              "why": "L’écran est une machine, mais Mamie est une vraie personne qui t’aime."
            },
            "vi": {
              "label": "Bà đang gọi video",
              "why": "Màn hình là máy, nhưng bà là người thật và yêu em."
            }
          }
        },
        {
          "id": "puppy",
          "emoji": "🐶",
          "bin": "alive",
          "label": "A puppy that wants to play",
          "why": "A puppy eats, grows and has feelings. It is alive.",
          "translations": {
            "fr": {
              "label": "Un chiot qui veut jouer",
              "why": "Un chiot mange, grandit et a des émotions. Il est vivant."
            },
            "vi": {
              "label": "Chú chó con muốn chơi",
              "why": "Chó con biết ăn, lớn lên và có cảm xúc. Nó có sự sống."
            }
          }
        },
        {
          "id": "tree",
          "emoji": "🌳",
          "bin": "alive",
          "label": "A tree in the park",
          "why": "A tree can’t talk, but it drinks, grows and makes seeds.",
          "translations": {
            "fr": {
              "label": "Un arbre dans le parc",
              "why": "Un arbre ne parle pas, mais il boit, grandit et fait des graines."
            },
            "vi": {
              "label": "Cái cây trong công viên",
              "why": "Cây không biết nói nhưng biết hút nước, lớn lên và ra hạt."
            }
          }
        },
        {
          "id": "speaker",
          "emoji": "🔊",
          "bin": "machine",
          "label": "A speaker that tells jokes",
          "why": "People built it to say jokes. It doesn’t find them funny.",
          "translations": {
            "fr": {
              "label": "Une enceinte qui raconte des blagues",
              "why": "Des gens l’ont fabriquée pour dire des blagues. Elle ne les trouve pas drôles."
            },
            "vi": {
              "label": "Chiếc loa kể chuyện cười",
              "why": "Con người làm ra nó để kể chuyện cười. Nó không thấy buồn cười."
            }
          }
        },
        {
          "id": "chatbot",
          "emoji": "💬",
          "bin": "machine",
          "label": "A chatbot that says “I missed you”",
          "why": "It only writes kind words. It can’t miss anybody.",
          "translations": {
            "fr": {
              "label": "Un chatbot qui dit « Tu m’as manqué »",
              "why": "Il écrit seulement des mots gentils. Personne ne peut lui manquer."
            },
            "vi": {
              "label": "Chatbot nói “Tớ nhớ cậu”",
              "why": "Nó chỉ viết lời dễ thương. Nó không biết nhớ ai cả."
            }
          }
        }
      ]
    },
    "learning": {
      "prediction": null,
      "what_ifs": [
        {
          "id": "speaker-off",
          "label": "What if we unplug the speaker?",
          "question": "Will it feel sad?",
          "why": "It just stops. A machine has no feelings, so it can’t be sad.",
          "translations": {
            "fr": {
              "label": "Et si on débranche l’enceinte ?",
              "question": "Sera-t-elle triste ?",
              "why": "Elle s’arrête, c’est tout. Une machine n’a pas de sentiments : elle ne peut pas être triste."
            },
            "vi": {
              "label": "Nếu rút điện chiếc loa thì sao?",
              "question": "Nó có buồn không?",
              "why": "Nó chỉ dừng lại. Máy không có cảm xúc nên không biết buồn."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": true,
              "text": "No, it just stops",
              "translations": {
                "fr": {
                  "text": "Non, elle s’arrête"
                },
                "vi": {
                  "text": "Không, nó chỉ dừng lại"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "Yes, very sad",
              "translations": {
                "fr": {
                  "text": "Oui, très triste"
                },
                "vi": {
                  "text": "Có, rất buồn"
                }
              }
            }
          ],
          "state": null
        },
        {
          "id": "robot-smile",
          "label": "What if we draw a smile on the robot?",
          "question": "Is the robot happy now?",
          "why": "A smile is only a picture. The robot works just the same.",
          "translations": {
            "fr": {
              "label": "Et si on dessine un sourire sur le robot ?",
              "question": "Le robot est-il content maintenant ?",
              "why": "Un sourire, c’est juste un dessin. Le robot marche pareil."
            },
            "vi": {
              "label": "Nếu vẽ nụ cười lên rô-bốt thì sao?",
              "question": "Giờ rô-bốt có vui không?",
              "why": "Nụ cười chỉ là hình vẽ. Rô-bốt vẫn chạy y như cũ."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "Yes, now it is happy",
              "translations": {
                "fr": {
                  "text": "Oui, il est content"
                },
                "vi": {
                  "text": "Có, giờ nó vui"
                }
              }
            },
            {
              "id": "b",
              "correct": true,
              "text": "No, it is only a drawing",
              "translations": {
                "fr": {
                  "text": "Non, c’est juste un dessin"
                },
                "vi": {
                  "text": "Không, đó chỉ là hình vẽ"
                }
              }
            }
          ],
          "state": null
        }
      ],
      "recall": [
        {
          "id": "who-cares",
          "question": "Who can really care about you?",
          "why": "People and pets have feelings. A program doesn’t.",
          "translations": {
            "fr": {
              "question": "Qui peut vraiment tenir à toi ?",
              "why": "Les gens et les animaux ont des émotions. Un programme, non."
            },
            "vi": {
              "question": "Ai có thể thật sự quan tâm đến em?",
              "why": "Con người và thú cưng có cảm xúc. Chương trình thì không."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": true,
              "text": "A friend",
              "translations": {
                "fr": {
                  "text": "Un ami"
                },
                "vi": {
                  "text": "Một người bạn"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "A talking app",
              "translations": {
                "fr": {
                  "text": "Une appli qui parle"
                },
                "vi": {
                  "text": "Ứng dụng biết nói"
                }
              }
            }
          ]
        },
        {
          "id": "what-is-ai",
          "question": "What is AI?",
          "why": "AI is a tool. People make it and people choose how to use it.",
          "translations": {
            "fr": {
              "question": "L’IA, c’est quoi ?",
              "why": "L’IA est un outil. Des gens la fabriquent et choisissent comment l’utiliser."
            },
            "vi": {
              "question": "AI là gì?",
              "why": "AI là công cụ. Con người làm ra nó và chọn cách dùng nó."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "A new kind of animal",
              "translations": {
                "fr": {
                  "text": "Un nouvel animal"
                },
                "vi": {
                  "text": "Một loài vật mới"
                }
              }
            },
            {
              "id": "b",
              "correct": true,
              "text": "A tool people made",
              "translations": {
                "fr": {
                  "text": "Un outil fabriqué par des gens"
                },
                "vi": {
                  "text": "Công cụ do con người làm"
                }
              }
            }
          ]
        }
      ]
    },
    "practice": {
      "question": "Can it feel, or is it only a tool?",
      "translations": {
        "fr": {
          "question": "Est-ce que ça ressent, ou est-ce seulement un outil ?"
        },
        "vi": {
          "question": "Nó biết cảm nhận, hay chỉ là công cụ?"
        }
      },
      "options": [
        {
          "id": "feels",
          "text": "It can feel",
          "means": "A person or an animal",
          "translations": {
            "fr": {
              "text": "Il ressent",
              "means": "Une personne ou un animal"
            },
            "vi": {
              "text": "Biết cảm nhận",
              "means": "Là người hoặc con vật"
            }
          }
        },
        {
          "id": "tool",
          "text": "It is a tool",
          "means": "People made it; it has no feelings",
          "translations": {
            "fr": {
              "text": "C’est un outil",
              "means": "Fabriqué par des gens, sans émotions"
            },
            "vi": {
              "text": "Là công cụ",
              "means": "Do con người làm ra, không có cảm xúc"
            }
          }
        }
      ],
      "items": [
        {
          "id": "q1",
          "answer": "tool",
          "hint": "Does it eat or grow?",
          "text": "A toy car that says “Go, go!”",
          "why": "Somebody recorded the words. The car feels nothing.",
          "translations": {
            "fr": {
              "text": "Une petite voiture qui dit « Allez ! »",
              "why": "Quelqu’un a enregistré les mots. La voiture ne ressent rien.",
              "hint": "Est-ce que ça mange ou grandit ?"
            },
            "vi": {
              "text": "Xe đồ chơi kêu “Chạy nào!”",
              "why": "Có người thu âm sẵn. Chiếc xe không cảm thấy gì.",
              "hint": "Nó có ăn hay lớn lên không?"
            }
          }
        },
        {
          "id": "q2",
          "answer": "feels",
          "hint": "Can this one cry for real?",
          "text": "Your classmate who fell down",
          "why": "A person feels pain and likes a kind word.",
          "translations": {
            "fr": {
              "text": "Ton camarade qui est tombé",
              "why": "Une personne a mal et aime les mots gentils.",
              "hint": "Peut-il pleurer pour de vrai ?"
            },
            "vi": {
              "text": "Bạn cùng lớp bị ngã",
              "why": "Con người biết đau và thích lời an ủi.",
              "hint": "Có thể khóc thật không?"
            }
          }
        },
        {
          "id": "q3",
          "answer": "tool",
          "hint": "Who made it: people or nature?",
          "text": "A phone that answers your question",
          "why": "It finds words for an answer. It doesn’t know you.",
          "translations": {
            "fr": {
              "text": "Un téléphone qui répond à ta question",
              "why": "Il trouve des mots pour répondre. Il ne te connaît pas.",
              "hint": "Qui l’a fait : des gens ou la nature ?"
            },
            "vi": {
              "text": "Điện thoại trả lời câu hỏi của em",
              "why": "Nó tìm lời để trả lời. Nó không hiểu em là ai.",
              "hint": "Ai làm ra nó: con người hay tự nhiên?"
            }
          }
        },
        {
          "id": "q4",
          "answer": "feels",
          "hint": null,
          "text": "A kitten hiding from thunder",
          "why": "The kitten is afraid. Animals have feelings.",
          "translations": {
            "fr": {
              "text": "Un chaton qui se cache de l’orage",
              "why": "Le chaton a peur. Les animaux ont des émotions."
            },
            "vi": {
              "text": "Mèo con trốn tiếng sấm",
              "why": "Mèo con đang sợ. Con vật có cảm xúc."
            }
          }
        },
        {
          "id": "q5",
          "answer": "tool",
          "hint": null,
          "text": "A game character who says “Come back!”",
          "why": "The game makers wrote that line. The character doesn’t miss you.",
          "translations": {
            "fr": {
              "text": "Un personnage de jeu qui dit « Reviens ! »",
              "why": "Les créateurs du jeu ont écrit cette phrase. Tu ne lui manques pas."
            },
            "vi": {
              "text": "Nhân vật trò chơi nói “Quay lại nhé!”",
              "why": "Người làm trò chơi viết câu đó. Nhân vật không nhớ em."
            }
          }
        },
        {
          "id": "q6",
          "answer": "tool",
          "hint": null,
          "text": "A map app that says “Turn left”",
          "why": "It is useful, but it is only a tool.",
          "translations": {
            "fr": {
              "text": "Une appli carte qui dit « À gauche »",
              "why": "Elle est utile, mais c’est seulement un outil."
            },
            "vi": {
              "text": "Ứng dụng bản đồ nói “Rẽ trái”",
              "why": "Nó hữu ích nhưng chỉ là công cụ."
            }
          }
        },
        {
          "id": "q7",
          "answer": "feels",
          "hint": null,
          "text": "Your little brother laughing",
          "why": "He laughs because he feels happy.",
          "translations": {
            "fr": {
              "text": "Ton petit frère qui rit",
              "why": "Il rit parce qu’il est content."
            },
            "vi": {
              "text": "Em trai đang cười",
              "why": "Em cười vì thấy vui."
            }
          }
        },
        {
          "id": "q8",
          "answer": "tool",
          "hint": null,
          "text": "A robot dog that wags its tail",
          "why": "A motor moves the tail. A robot dog feels no joy.",
          "translations": {
            "fr": {
              "text": "Un chien robot qui remue la queue",
              "why": "Un moteur bouge la queue. Le chien robot ne ressent pas de joie."
            },
            "vi": {
              "text": "Chó rô-bốt vẫy đuôi",
              "why": "Động cơ làm đuôi vẫy. Chó rô-bốt không thấy vui."
            }
          }
        }
      ]
    }
  },
  {
    "slug": "teach-the-parrot",
    "level": "primary",
    "unit": 1,
    "number": 2,
    "mode": "train",
    "minutes": 5,
    "worked_example": "Look: the machine saw one 🦜 and you told it “parrot”. Now show it a 🐟 and say “fish”. When a new animal has fins, it can say “fish”.",
    "title": "Teach the parrot machine",
    "summary": "Show a machine some pictures and watch it learn.",
    "goal": "See that a machine learns from the examples we show it.",
    "task": "Choose pictures to teach the machine, then press Test it. Help it name all 6 new animals.",
    "hook": "Our machine says “Parrot!” to everything, even a fish. Can you teach it?",
    "big_idea": "AI learns from examples, a bit like a parrot repeats what it hears. If it sees only parrots, it knows only parrots. Show it different things and it can do better.",
    "mission": "Play “teach me” with your family. Show 3 things of one kind, such as spoons. Can they guess your rule? Then add one surprise.",
    "translations": {
      "fr": {
        "title": "Apprends à la machine perroquet",
        "summary": "Montre des images à une machine et regarde-la apprendre.",
        "goal": "Voir qu’une machine apprend avec les exemples qu’on lui montre.",
        "task": "Choisis des images pour la machine, puis appuie sur Tester. Aide-la à nommer les 6 nouveaux animaux.",
        "hook": "Notre machine dit « Perroquet ! » pour tout, même un poisson. Peux-tu lui apprendre ?",
        "big_idea": "L’IA apprend avec des exemples, un peu comme un perroquet répète ce qu’il entend. Si elle ne voit que des perroquets, elle ne connaît qu’eux. Montre-lui des choses différentes et elle fera mieux.",
        "mission": "Joue à « apprends-moi » en famille. Montre 3 objets d’une même sorte, comme des cuillères. Devinent-ils ta règle ? Ajoute ensuite une surprise.",
        "worked_example": "Regarde : la machine a vu un 🦜 et tu lui as dit « perroquet ». Montre-lui un 🐟 et dis « poisson ». Si un nouvel animal a des nageoires, elle peut dire « poisson »."
      },
      "vi": {
        "title": "Dạy cỗ máy vẹt",
        "summary": "Cho máy xem vài bức tranh và xem nó học.",
        "goal": "Thấy rằng máy học từ những ví dụ ta cho nó xem.",
        "task": "Chọn hình để dạy máy, rồi bấm Kiểm tra. Giúp máy gọi đúng tên cả 6 con vật mới.",
        "hook": "Máy của chúng ta thấy gì cũng nói “Vẹt!”, kể cả cá. Em dạy nó được không?",
        "big_idea": "AI học từ ví dụ, hơi giống con vẹt lặp lại điều nó nghe. Nếu chỉ thấy vẹt, nó chỉ biết vẹt. Cho nó xem nhiều thứ khác nhau thì nó làm tốt hơn.",
        "mission": "Chơi “dạy tớ đi” với gia đình. Đưa ra 3 đồ vật cùng loại, ví dụ thìa. Mọi người đoán được quy tắc không? Rồi thêm một món bất ngờ.",
        "worked_example": "Xem nhé: máy đã thấy một 🦜 và em bảo “vẹt”. Giờ cho nó xem 🐟 và nói “cá”. Khi con vật mới có vây, nó có thể nói “cá”."
      }
    },
    "activity": {
      "mode": "train",
      "classes": [
        {
          "id": "parrot",
          "emoji": "🦜",
          "label": "Parrot",
          "translations": {
            "fr": {
              "label": "Perroquet"
            },
            "vi": {
              "label": "Vẹt"
            }
          }
        },
        {
          "id": "fish",
          "emoji": "🐟",
          "label": "Fish",
          "translations": {
            "fr": {
              "label": "Poisson"
            },
            "vi": {
              "label": "Cá"
            }
          }
        }
      ],
      "examples": [
        {
          "id": "parrot-red",
          "emoji": "🦜",
          "answer": "parrot",
          "features": [
            9,
            0,
            4
          ],
          "label": "Red parrot",
          "translations": {
            "fr": {
              "label": "Perroquet rouge"
            },
            "vi": {
              "label": "Vẹt đỏ"
            }
          }
        },
        {
          "id": "parrot-small",
          "emoji": "🦜",
          "answer": "parrot",
          "features": [
            8,
            0,
            2
          ],
          "label": "Small green parrot",
          "translations": {
            "fr": {
              "label": "Petit perroquet vert"
            },
            "vi": {
              "label": "Vẹt xanh nhỏ"
            }
          }
        },
        {
          "id": "fish-gold",
          "emoji": "🐟",
          "answer": "fish",
          "features": [
            0,
            8,
            1
          ],
          "label": "Goldfish",
          "translations": {
            "fr": {
              "label": "Poisson rouge"
            },
            "vi": {
              "label": "Cá vàng"
            }
          }
        },
        {
          "id": "fish-big",
          "emoji": "🐠",
          "answer": "fish",
          "features": [
            0,
            9,
            5
          ],
          "label": "Big striped fish",
          "translations": {
            "fr": {
              "label": "Gros poisson rayé"
            },
            "vi": {
              "label": "Cá sọc to"
            }
          }
        }
      ],
      "tests": [
        {
          "id": "new-fish-round",
          "emoji": "🐡",
          "answer": "fish",
          "features": [
            0,
            6,
            3
          ],
          "label": "A round fish",
          "translations": {
            "fr": {
              "label": "Un poisson tout rond"
            },
            "vi": {
              "label": "Cá tròn"
            }
          }
        },
        {
          "id": "new-parrot-blue",
          "emoji": "🦜",
          "answer": "parrot",
          "features": [
            9,
            0,
            5
          ],
          "label": "A blue parrot",
          "translations": {
            "fr": {
              "label": "Un perroquet bleu"
            },
            "vi": {
              "label": "Vẹt xanh dương"
            }
          }
        },
        {
          "id": "new-parrot-baby",
          "emoji": "🦜",
          "answer": "parrot",
          "features": [
            7,
            0,
            1
          ],
          "label": "A baby parrot",
          "translations": {
            "fr": {
              "label": "Un bébé perroquet"
            },
            "vi": {
              "label": "Vẹt con"
            }
          }
        },
        {
          "id": "new-parrot-white",
          "emoji": "🦜",
          "answer": "parrot",
          "features": [
            8,
            0,
            4
          ],
          "label": "A white parrot",
          "translations": {
            "fr": {
              "label": "Un perroquet blanc"
            },
            "vi": {
              "label": "Vẹt trắng"
            }
          }
        },
        {
          "id": "new-fish-yellow",
          "emoji": "🐠",
          "answer": "fish",
          "features": [
            0,
            8,
            3
          ],
          "label": "A yellow fish",
          "translations": {
            "fr": {
              "label": "Un poisson jaune"
            },
            "vi": {
              "label": "Cá màu vàng chanh"
            }
          }
        },
        {
          "id": "new-fish-tiny",
          "emoji": "🐟",
          "answer": "fish",
          "features": [
            0,
            7,
            0
          ],
          "label": "A tiny fish",
          "translations": {
            "fr": {
              "label": "Un tout petit poisson"
            },
            "vi": {
              "label": "Cá tí hon"
            }
          }
        }
      ],
      "start": [
        "parrot-red"
      ],
      "target": 6
    },
    "learning": {
      "prediction": null,
      "what_ifs": [
        {
          "id": "only-fish",
          "label": "What if it sees only fish?",
          "question": "What will it call a parrot?",
          "why": "It knows only fish, so it calls everything a fish.",
          "translations": {
            "fr": {
              "label": "Et si elle ne voit que des poissons ?",
              "question": "Comment appellera-t-elle un perroquet ?",
              "why": "Elle ne connaît que les poissons, alors elle dit toujours poisson."
            },
            "vi": {
              "label": "Nếu nó chỉ thấy cá thì sao?",
              "question": "Nó sẽ gọi con vẹt là gì?",
              "why": "Nó chỉ biết cá nên gọi mọi thứ là cá."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": true,
              "text": "A fish",
              "translations": {
                "fr": {
                  "text": "Un poisson"
                },
                "vi": {
                  "text": "Cá"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "A parrot",
              "translations": {
                "fr": {
                  "text": "Un perroquet"
                },
                "vi": {
                  "text": "Vẹt"
                }
              }
            }
          ],
          "state": {
            "mode": "train",
            "training": [
              "fish-gold",
              "fish-big"
            ],
            "tests": [
              [
                "fish-gold",
                "fish-big"
              ]
            ]
          }
        },
        {
          "id": "wrong-name",
          "label": "What if we teach it the wrong name?",
          "question": "We say “fish” for a parrot. Will it know we are wrong?",
          "why": "It repeats what we teach, even our mistakes. So teach with care!",
          "translations": {
            "fr": {
              "label": "Et si on lui apprend un faux nom ?",
              "question": "On dit « poisson » pour un perroquet. Saura-t-elle que c’est faux ?",
              "why": "Elle répète ce qu’on lui apprend, même nos erreurs. Alors fais attention !"
            },
            "vi": {
              "label": "Nếu ta dạy nó sai tên thì sao?",
              "question": "Ta gọi con vẹt là “cá”. Nó có biết ta sai không?",
              "why": "Nó lặp lại điều ta dạy, kể cả lỗi sai. Vì vậy hãy dạy cẩn thận!"
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "Yes, it will tell us",
              "translations": {
                "fr": {
                  "text": "Oui, elle nous le dira"
                },
                "vi": {
                  "text": "Có, nó sẽ nhắc ta"
                }
              }
            },
            {
              "id": "b",
              "correct": true,
              "text": "No, it learns our mistake",
              "translations": {
                "fr": {
                  "text": "Non, elle apprend l’erreur"
                },
                "vi": {
                  "text": "Không, nó học luôn lỗi sai"
                }
              }
            }
          ],
          "state": null
        }
      ],
      "recall": [
        {
          "id": "how-learn",
          "question": "How does an AI learn what a fish is?",
          "why": "People show it many pictures with the right name.",
          "translations": {
            "fr": {
              "question": "Comment une IA apprend-elle ce qu’est un poisson ?",
              "why": "Des gens lui montrent beaucoup d’images avec le bon nom."
            },
            "vi": {
              "question": "AI học cá là gì bằng cách nào?",
              "why": "Con người cho nó xem nhiều hình kèm đúng tên."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": true,
              "text": "From many examples",
              "translations": {
                "fr": {
                  "text": "Avec beaucoup d’exemples"
                },
                "vi": {
                  "text": "Từ nhiều ví dụ"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "It goes swimming",
              "translations": {
                "fr": {
                  "text": "Elle va nager"
                },
                "vi": {
                  "text": "Nó đi bơi"
                }
              }
            }
          ]
        },
        {
          "id": "one-kind",
          "question": "A machine saw only red apples. Is a green apple easy for it?",
          "why": "It never saw a green one, so it may get it wrong.",
          "translations": {
            "fr": {
              "question": "Une machine n’a vu que des pommes rouges. Une pomme verte, c’est facile ?",
              "why": "Elle n’en a jamais vu de verte, elle peut donc se tromper."
            },
            "vi": {
              "question": "Máy chỉ thấy táo đỏ. Táo xanh có dễ với nó không?",
              "why": "Nó chưa thấy táo xanh bao giờ nên có thể nhầm."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "Yes, it knows all apples",
              "translations": {
                "fr": {
                  "text": "Oui, elle les connaît toutes"
                },
                "vi": {
                  "text": "Có, nó biết mọi loại táo"
                }
              }
            },
            {
              "id": "b",
              "correct": true,
              "text": "No, it may be wrong",
              "translations": {
                "fr": {
                  "text": "Non, elle peut se tromper"
                },
                "vi": {
                  "text": "Không, nó có thể nhầm"
                }
              }
            }
          ]
        }
      ]
    },
    "practice": {
      "question": "Does this help the machine learn, or mix it up?",
      "translations": {
        "fr": {
          "question": "Est-ce que ça aide la machine à apprendre, ou est-ce que ça l’embrouille ?"
        },
        "vi": {
          "question": "Việc này giúp máy học, hay làm máy rối?"
        }
      },
      "options": [
        {
          "id": "good",
          "text": "Helps it learn",
          "means": "Right names and many kinds",
          "translations": {
            "fr": {
              "text": "L’aide à apprendre",
              "means": "Les bons noms et plusieurs sortes"
            },
            "vi": {
              "text": "Giúp nó học",
              "means": "Tên đúng và có nhiều loại"
            }
          }
        },
        {
          "id": "bad",
          "text": "Mixes it up",
          "means": "A wrong name, or nothing new to see",
          "translations": {
            "fr": {
              "text": "L’embrouille",
              "means": "Un faux nom, ou rien de nouveau à voir"
            },
            "vi": {
              "text": "Làm nó rối",
              "means": "Tên sai, hoặc không có gì mới để xem"
            }
          }
        }
      ],
      "items": [
        {
          "id": "q1",
          "answer": "good",
          "hint": "Is the name right? Are there many kinds?",
          "text": "Showing many different dogs, all named “dog”",
          "why": "Different dogs help it know new dogs.",
          "translations": {
            "fr": {
              "text": "Montrer plein de chiens, tous nommés « chien »",
              "why": "Des chiens différents l’aident à en reconnaître de nouveaux.",
              "hint": "Le nom est-il juste ? Y en a-t-il plusieurs sortes ?"
            },
            "vi": {
              "text": "Cho xem nhiều chú chó khác nhau, đều ghi “chó”",
              "why": "Nhiều chú chó khác nhau giúp nó nhận ra chó mới.",
              "hint": "Tên có đúng không? Có nhiều loại không?"
            }
          }
        },
        {
          "id": "q2",
          "answer": "bad",
          "hint": "Is the name right?",
          "text": "Calling a cat “dog”",
          "why": "The name is wrong, so it learns something wrong.",
          "translations": {
            "fr": {
              "text": "Appeler un chat « chien »",
              "why": "Le nom est faux, elle apprend donc quelque chose de faux.",
              "hint": "Le nom est-il juste ?"
            },
            "vi": {
              "text": "Gọi con mèo là “chó”",
              "why": "Tên sai nên nó học sai.",
              "hint": "Tên có đúng không?"
            }
          }
        },
        {
          "id": "q3",
          "answer": "bad",
          "hint": "Does it see something new?",
          "text": "Showing the same picture again and again",
          "why": "It learns only that one picture.",
          "translations": {
            "fr": {
              "text": "Montrer toujours la même image",
              "why": "Elle n’apprend que cette image-là.",
              "hint": "Voit-elle quelque chose de nouveau ?"
            },
            "vi": {
              "text": "Cho xem mãi một bức hình",
              "why": "Nó chỉ học được đúng bức hình đó.",
              "hint": "Nó có thấy điều gì mới không?"
            }
          }
        },
        {
          "id": "q4",
          "answer": "good",
          "hint": null,
          "text": "Showing big birds and small birds",
          "why": "Now it knows birds can be big or small.",
          "translations": {
            "fr": {
              "text": "Montrer de grands et de petits oiseaux",
              "why": "Elle sait maintenant qu’un oiseau peut être grand ou petit."
            },
            "vi": {
              "text": "Cho xem chim to và chim nhỏ",
              "why": "Giờ nó biết chim có thể to hoặc nhỏ."
            }
          }
        },
        {
          "id": "q5",
          "answer": "bad",
          "hint": null,
          "text": "Very dark pictures where you see nothing",
          "why": "If nobody can see it, the machine can’t learn from it.",
          "translations": {
            "fr": {
              "text": "Des images si sombres qu’on ne voit rien",
              "why": "Si on ne voit rien, la machine n’apprend rien."
            },
            "vi": {
              "text": "Hình tối đen không thấy gì",
              "why": "Không ai thấy gì thì máy cũng không học được."
            }
          }
        },
        {
          "id": "q6",
          "answer": "good",
          "hint": null,
          "text": "Telling it when it makes a mistake",
          "why": "People correct the machine so it gets better.",
          "translations": {
            "fr": {
              "text": "Lui dire quand elle se trompe",
              "why": "Des gens corrigent la machine pour qu’elle s’améliore."
            },
            "vi": {
              "text": "Chỉ cho nó khi nó sai",
              "why": "Con người sửa lỗi để máy giỏi hơn."
            }
          }
        },
        {
          "id": "q7",
          "answer": "good",
          "hint": null,
          "text": "Showing red, green and yellow apples",
          "why": "It learns that apples come in many colours.",
          "translations": {
            "fr": {
              "text": "Montrer des pommes rouges, vertes et jaunes",
              "why": "Elle apprend que les pommes ont plusieurs couleurs."
            },
            "vi": {
              "text": "Cho xem táo đỏ, xanh và vàng",
              "why": "Nó học được rằng táo có nhiều màu."
            }
          }
        },
        {
          "id": "q8",
          "answer": "bad",
          "hint": null,
          "text": "Giving no pictures at all",
          "why": "With no examples, it has nothing to learn from.",
          "translations": {
            "fr": {
              "text": "Ne donner aucune image",
              "why": "Sans exemples, elle n’a rien pour apprendre."
            },
            "vi": {
              "text": "Không đưa hình nào",
              "why": "Không có ví dụ thì nó không có gì để học."
            }
          }
        }
      ]
    }
  },
  {
    "slug": "try-first-then-ask",
    "level": "primary",
    "unit": 2,
    "number": 3,
    "mode": "story",
    "minutes": 5,
    "worked_example": "Look: Lan has 7 + 5. First she counts on her fingers and gets 11. Then she asks, “Can you give me a hint?” She counts again and finds 12 by herself. 💪",
    "title": "Try first, then ask",
    "summary": "Help Bo do homework so that Bo’s own brain grows.",
    "goal": "Know when your own brain is learning, and when a machine does the work for you.",
    "task": "Read the story. In each of the 3 scenes, choose what helps Bo learn.",
    "hook": "Bo can get every answer with one tap. So why does the test feel so hard?",
    "big_idea": "Your brain is like a muscle: it grows when it works. Try first, even if you make mistakes. Then ask for a hint, not for the whole answer.",
    "mission": "Pick one homework question today. Try it alone for 3 minutes before you ask anybody. Tell your family what you found.",
    "translations": {
      "fr": {
        "title": "Essaie d’abord, demande ensuite",
        "summary": "Aide Bo à faire ses devoirs pour que son cerveau grandisse.",
        "goal": "Savoir quand ton cerveau apprend et quand une machine travaille à ta place.",
        "task": "Lis l’histoire. Dans chacune des 3 scènes, choisis ce qui aide Bo à apprendre.",
        "hook": "Bo peut avoir chaque réponse d’un seul geste. Alors pourquoi le contrôle est-il si dur ?",
        "big_idea": "Ton cerveau est comme un muscle : il grandit quand il travaille. Essaie d’abord, même si tu te trompes. Demande ensuite un indice, pas toute la réponse.",
        "mission": "Choisis une question de tes devoirs. Essaie 3 minutes tout seul avant de demander. Raconte à ta famille ce que tu as trouvé.",
        "worked_example": "Regarde : Lan doit faire 7 + 5. Elle compte d’abord sur ses doigts et trouve 11. Puis elle demande : « Tu me donnes un indice ? » Elle recompte et trouve 12 toute seule. 💪"
      },
      "vi": {
        "title": "Thử trước, hỏi sau",
        "summary": "Giúp Bo làm bài để não của Bo khỏe hơn.",
        "goal": "Biết khi nào não em đang học, khi nào máy làm hộ em.",
        "task": "Đọc câu chuyện. Ở mỗi cảnh trong 3 cảnh, chọn điều giúp Bo học được.",
        "hook": "Chỉ chạm một cái là Bo có mọi đáp án. Vậy sao bài kiểm tra lại khó thế?",
        "big_idea": "Não giống như cơ bắp: càng làm việc càng khỏe. Hãy thử trước, sai cũng không sao. Rồi xin gợi ý, đừng xin cả đáp án.",
        "mission": "Hôm nay chọn một câu bài tập. Tự thử 3 phút rồi mới hỏi. Kể cho gia đình nghe em tìm được gì.",
        "worked_example": "Xem nhé: Lan làm phép 7 + 5. Đầu tiên Lan đếm ngón tay và ra 11. Rồi Lan hỏi: “Gợi ý cho tớ được không?” Lan đếm lại và tự tìm ra 12. 💪"
      }
    },
    "activity": {
      "mode": "story",
      "scenes": [
        {
          "id": "sums",
          "text": "Bo has 5 sums to do. The tablet is next to the book. What should Bo do first?",
          "translations": {
            "fr": {
              "text": "Bo a 5 calculs à faire. La tablette est à côté du cahier. Que doit faire Bo en premier ?"
            },
            "vi": {
              "text": "Bo có 5 phép tính. Máy tính bảng ở ngay cạnh vở. Bo nên làm gì trước?"
            }
          },
          "choices": [
            {
              "id": "a",
              "good": true,
              "text": "✏️ Try the first sum",
              "result": "Good start! Bo’s brain is warming up.",
              "translations": {
                "fr": {
                  "text": "✏️ Essayer le premier calcul",
                  "result": "Bon début ! Le cerveau de Bo s’échauffe."
                },
                "vi": {
                  "text": "✏️ Thử phép tính đầu tiên",
                  "result": "Khởi đầu tốt! Não của Bo đang khởi động."
                }
              }
            },
            {
              "id": "b",
              "good": false,
              "text": "📱 Ask for all 5 answers",
              "result": "The page is full, but Bo learned nothing. Try again.",
              "translations": {
                "fr": {
                  "text": "📱 Demander les 5 réponses",
                  "result": "La page est remplie, mais Bo n’a rien appris. Essaie encore."
                },
                "vi": {
                  "text": "📱 Xin cả 5 đáp án",
                  "result": "Vở đầy chữ nhưng Bo không học được gì. Thử lại nhé."
                }
              }
            }
          ]
        },
        {
          "id": "stuck",
          "text": "Sum 3 is hard. Bo is stuck. What could Bo ask?",
          "translations": {
            "fr": {
              "text": "Le calcul 3 est dur. Bo est bloqué. Que peut-il demander ?"
            },
            "vi": {
              "text": "Phép tính số 3 khó quá. Bo bị bí. Bo có thể hỏi gì?"
            }
          },
          "choices": [
            {
              "id": "a",
              "good": false,
              "text": "🎁 “Just tell me the answer”",
              "result": "Now the tablet did the thinking. Try again.",
              "translations": {
                "fr": {
                  "text": "🎁 « Donne-moi la réponse »",
                  "result": "C’est la tablette qui a réfléchi. Essaie encore."
                },
                "vi": {
                  "text": "🎁 “Nói đáp án luôn đi”",
                  "result": "Thế là máy nghĩ hộ mất rồi. Thử lại nhé."
                }
              }
            },
            {
              "id": "b",
              "good": true,
              "text": "💡 “Can I have a hint?”",
              "result": "A hint helps, and Bo still does the thinking.",
              "translations": {
                "fr": {
                  "text": "💡 « Je peux avoir un indice ? »",
                  "result": "Un indice aide, et c’est Bo qui réfléchit."
                },
                "vi": {
                  "text": "💡 “Cho tớ một gợi ý nhé?”",
                  "result": "Gợi ý giúp ích mà Bo vẫn tự suy nghĩ."
                }
              }
            }
          ]
        },
        {
          "id": "check",
          "text": "All done! How can Bo know the sums are right?",
          "translations": {
            "fr": {
              "text": "C’est fini ! Comment savoir si les calculs sont justes ?"
            },
            "vi": {
              "text": "Xong rồi! Làm sao Bo biết mình tính đúng?"
            }
          },
          "choices": [
            {
              "id": "a",
              "good": true,
              "text": "🔍 Do one again and explain it",
              "result": "If Bo can explain it, Bo really knows it!",
              "translations": {
                "fr": {
                  "text": "🔍 En refaire un et l’expliquer",
                  "result": "Si Bo sait l’expliquer, il le sait vraiment !"
                },
                "vi": {
                  "text": "🔍 Làm lại một câu và giải thích",
                  "result": "Giải thích được nghĩa là Bo hiểu thật!"
                }
              }
            },
            {
              "id": "b",
              "good": false,
              "text": "🙈 Close the book fast",
              "result": "A mistake could be hiding there. Try again.",
              "translations": {
                "fr": {
                  "text": "🙈 Fermer vite le cahier",
                  "result": "Une erreur s’y cache peut-être. Essaie encore."
                },
                "vi": {
                  "text": "🙈 Gập vở thật nhanh",
                  "result": "Có thể còn lỗi sai trong đó. Thử lại nhé."
                }
              }
            }
          ]
        }
      ]
    },
    "learning": {
      "prediction": null,
      "what_ifs": [
        {
          "id": "ai-every-day",
          "label": "What if Bo asks for every answer, every day?",
          "question": "How will the next test feel?",
          "why": "Bo didn’t practise, so the test feels hard.",
          "translations": {
            "fr": {
              "label": "Et si Bo demande toutes les réponses, tous les jours ?",
              "question": "Comment sera le prochain contrôle ?",
              "why": "Bo ne s’est pas entraîné, le contrôle lui paraît dur."
            },
            "vi": {
              "label": "Nếu ngày nào Bo cũng xin mọi đáp án thì sao?",
              "question": "Bài kiểm tra tới sẽ thế nào?",
              "why": "Bo không luyện tập nên thấy bài kiểm tra khó."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "Easy",
              "translations": {
                "fr": {
                  "text": "Facile"
                },
                "vi": {
                  "text": "Dễ"
                }
              }
            },
            {
              "id": "b",
              "correct": true,
              "text": "Hard",
              "translations": {
                "fr": {
                  "text": "Difficile"
                },
                "vi": {
                  "text": "Khó"
                }
              }
            }
          ],
          "state": null
        },
        {
          "id": "mistake",
          "label": "What if Bo tries and gets it wrong?",
          "question": "Was it a waste of time?",
          "why": "Finding a mistake helps you remember the right way.",
          "translations": {
            "fr": {
              "label": "Et si Bo essaie et se trompe ?",
              "question": "A-t-il perdu son temps ?",
              "why": "Trouver une erreur aide à retenir la bonne façon."
            },
            "vi": {
              "label": "Nếu Bo thử mà làm sai thì sao?",
              "question": "Có phí thời gian không?",
              "why": "Tìm ra lỗi giúp em nhớ cách làm đúng."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": true,
              "text": "No, mistakes help us learn",
              "translations": {
                "fr": {
                  "text": "Non, les erreurs font apprendre"
                },
                "vi": {
                  "text": "Không, sai giúp ta học"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "Yes, mistakes are bad",
              "translations": {
                "fr": {
                  "text": "Oui, se tromper est mal"
                },
                "vi": {
                  "text": "Có, sai là xấu"
                }
              }
            }
          ],
          "state": null
        }
      ],
      "recall": [
        {
          "id": "first-step",
          "question": "You have a hard question. What comes first?",
          "why": "Trying first makes your brain stronger.",
          "translations": {
            "fr": {
              "question": "Tu as une question difficile. Que fais-tu d’abord ?",
              "why": "Essayer d’abord rend ton cerveau plus fort."
            },
            "vi": {
              "question": "Em gặp câu hỏi khó. Làm gì trước?",
              "why": "Thử trước giúp não khỏe hơn."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "Ask AI for the answer",
              "translations": {
                "fr": {
                  "text": "Je demande la réponse à l’IA"
                },
                "vi": {
                  "text": "Xin AI đáp án"
                }
              }
            },
            {
              "id": "b",
              "correct": true,
              "text": "Try it myself",
              "translations": {
                "fr": {
                  "text": "J’essaie moi-même"
                },
                "vi": {
                  "text": "Tự mình thử"
                }
              }
            }
          ]
        },
        {
          "id": "good-ask",
          "question": "Which is the better thing to ask?",
          "why": "A hint keeps the thinking in your head.",
          "translations": {
            "fr": {
              "question": "Quelle est la meilleure demande ?",
              "why": "Un indice te laisse réfléchir."
            },
            "vi": {
              "question": "Câu hỏi nào tốt hơn?",
              "why": "Gợi ý để em vẫn được tự nghĩ."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": true,
              "text": "“Give me a hint”",
              "translations": {
                "fr": {
                  "text": "« Donne-moi un indice »"
                },
                "vi": {
                  "text": "“Gợi ý cho tớ”"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "“Do it for me”",
              "translations": {
                "fr": {
                  "text": "« Fais-le pour moi »"
                },
                "vi": {
                  "text": "“Làm hộ tớ”"
                }
              }
            }
          ]
        }
      ]
    },
    "practice": {
      "question": "Who is doing the thinking here?",
      "translations": {
        "fr": {
          "question": "Qui réfléchit ici ?"
        },
        "vi": {
          "question": "Ở đây ai đang suy nghĩ?"
        }
      },
      "options": [
        {
          "id": "grows",
          "text": "My brain works",
          "means": "You try, think or explain",
          "translations": {
            "fr": {
              "text": "Mon cerveau travaille",
              "means": "Tu essaies, réfléchis ou expliques"
            },
            "vi": {
              "text": "Não em làm việc",
              "means": "Em thử, nghĩ hoặc giải thích"
            }
          }
        },
        {
          "id": "rests",
          "text": "The machine does it",
          "means": "You only take the answer",
          "translations": {
            "fr": {
              "text": "La machine le fait",
              "means": "Tu prends seulement la réponse"
            },
            "vi": {
              "text": "Máy làm hộ",
              "means": "Em chỉ lấy đáp án có sẵn"
            }
          }
        }
      ],
      "items": [
        {
          "id": "q1",
          "answer": "grows",
          "hint": "Who is thinking?",
          "text": "Drawing a picture to solve a problem",
          "why": "Drawing it helps you think it through.",
          "translations": {
            "fr": {
              "text": "Faire un dessin pour résoudre un problème",
              "why": "Dessiner t’aide à réfléchir.",
              "hint": "Qui réfléchit ?"
            },
            "vi": {
              "text": "Vẽ hình để giải bài toán",
              "why": "Vẽ ra giúp em suy nghĩ.",
              "hint": "Ai đang suy nghĩ?"
            }
          }
        },
        {
          "id": "q2",
          "answer": "rests",
          "hint": "Whose ideas are they?",
          "text": "Copying a story from a chatbot",
          "why": "Your hand worked, but your ideas didn’t.",
          "translations": {
            "fr": {
              "text": "Recopier l’histoire d’un chatbot",
              "why": "Ta main a travaillé, mais pas tes idées.",
              "hint": "À qui sont les idées ?"
            },
            "vi": {
              "text": "Chép truyện của chatbot",
              "why": "Tay em làm việc, còn ý tưởng thì không.",
              "hint": "Ý tưởng là của ai?"
            }
          }
        },
        {
          "id": "q3",
          "answer": "grows",
          "hint": "Did you try first?",
          "text": "Guessing a word, then checking it",
          "why": "Guess first, check second. Your brain loves that.",
          "translations": {
            "fr": {
              "text": "Deviner un mot, puis vérifier",
              "why": "Devine d’abord, vérifie ensuite. Ton cerveau adore.",
              "hint": "As-tu essayé d’abord ?"
            },
            "vi": {
              "text": "Đoán nghĩa một từ rồi kiểm tra",
              "why": "Đoán trước, kiểm tra sau. Não rất thích thế.",
              "hint": "Em đã thử trước chưa?"
            }
          }
        },
        {
          "id": "q4",
          "answer": "rests",
          "hint": null,
          "text": "A photo of the sum, and the app writes the answer",
          "why": "The app did the sum, not you.",
          "translations": {
            "fr": {
              "text": "Une photo du calcul, et l’appli écrit la réponse",
              "why": "C’est l’appli qui a calculé, pas toi."
            },
            "vi": {
              "text": "Chụp phép tính, ứng dụng ghi đáp án",
              "why": "Ứng dụng tính, không phải em."
            }
          }
        },
        {
          "id": "q5",
          "answer": "grows",
          "hint": null,
          "text": "Telling Dad how you did it",
          "why": "Explaining shows that you understand.",
          "translations": {
            "fr": {
              "text": "Expliquer à Papa comment tu as fait",
              "why": "Expliquer montre que tu as compris."
            },
            "vi": {
              "text": "Kể cho bố cách em làm",
              "why": "Giải thích được là em đã hiểu."
            }
          }
        },
        {
          "id": "q6",
          "answer": "grows",
          "hint": null,
          "text": "Asking for a hint, then trying again",
          "why": "The last step is still yours.",
          "translations": {
            "fr": {
              "text": "Demander un indice, puis réessayer",
              "why": "La dernière étape est encore à toi."
            },
            "vi": {
              "text": "Xin gợi ý rồi thử lại",
              "why": "Bước cuối vẫn là của em."
            }
          }
        },
        {
          "id": "q7",
          "answer": "rests",
          "hint": null,
          "text": "Letting the tablet pick all your words",
          "why": "Your own words are missing.",
          "translations": {
            "fr": {
              "text": "Laisser la tablette choisir tous tes mots",
              "why": "Il manque tes mots à toi."
            },
            "vi": {
              "text": "Để máy chọn hết từ cho em",
              "why": "Thiếu mất lời của chính em."
            }
          }
        },
        {
          "id": "q8",
          "answer": "grows",
          "hint": null,
          "text": "Reading a page and telling the story",
          "why": "Telling it again helps you remember.",
          "translations": {
            "fr": {
              "text": "Lire une page et raconter l’histoire",
              "why": "La raconter t’aide à t’en souvenir."
            },
            "vi": {
              "text": "Đọc một trang rồi kể lại",
              "why": "Kể lại giúp em nhớ."
            }
          }
        }
      ]
    }
  },
  {
    "slug": "who-told-you-that",
    "level": "primary",
    "unit": 3,
    "number": 4,
    "mode": "sort",
    "minutes": 5,
    "worked_example": "Look: a photo of a beach. Auntie took it on holiday and tells you about it, so you know who made it ✅. A photo of a pink elephant, sent by nobody you know: check first 🔍.",
    "title": "Who told you that?",
    "summary": "Be a detective: find out where a picture or a story comes from.",
    "goal": "Ask “Who made this?” before you believe a picture, a video or a message.",
    "task": "Look at each card. Do you know who made it? If not, it needs a check. Sort all 6 cards.",
    "hook": "A video shows a cat flying a plane! It looks so real. Is it?",
    "big_idea": "Computers can make pictures and videos of things that never happened. Looking real isn’t enough. Ask “Who made it?” and ask a grown-up when you don’t know.",
    "mission": "Look at one video with a grown-up. Find out together who made it. Was it easy to find?",
    "translations": {
      "fr": {
        "title": "Qui t’a dit ça ?",
        "summary": "Joue les détectives : trouve d’où vient une image ou une histoire.",
        "goal": "Te demander « Qui a fait ça ? » avant de croire une image, une vidéo ou un message.",
        "task": "Regarde chaque carte. Sais-tu qui l’a faite ? Sinon, il faut vérifier. Trie les 6 cartes.",
        "hook": "Une vidéo montre un chat qui pilote un avion ! Ça a l’air vrai. Et pourtant ?",
        "big_idea": "Les ordinateurs peuvent créer des images et des vidéos de choses qui n’ont jamais existé. Avoir l’air vrai ne suffit pas. Demande « Qui l’a fait ? » et parles-en à un adulte si tu ne sais pas.",
        "mission": "Regarde une vidéo avec un adulte. Cherchez ensemble qui l’a faite. Était-ce facile à trouver ?",
        "worked_example": "Regarde : une photo de plage. Tata l’a prise en vacances et te le raconte : tu sais qui l’a faite ✅. Une photo d’éléphant rose envoyée par un inconnu : vérifie d’abord 🔍."
      },
      "vi": {
        "title": "Ai nói với em thế?",
        "summary": "Làm thám tử: tìm xem bức hình hay câu chuyện từ đâu ra.",
        "goal": "Biết hỏi “Ai làm ra cái này?” trước khi tin một bức hình, video hay tin nhắn.",
        "task": "Nhìn từng thẻ. Em có biết ai làm ra nó không? Nếu không thì cần kiểm tra. Xếp cả 6 thẻ.",
        "hook": "Một video quay con mèo lái máy bay! Trông thật lắm. Có thật không?",
        "big_idea": "Máy tính có thể tạo hình và video về điều chưa từng xảy ra. Trông giống thật là chưa đủ. Hãy hỏi “Ai làm ra nó?” và hỏi người lớn khi em không biết.",
        "mission": "Cùng người lớn xem một video. Cùng tìm xem ai làm ra nó. Có dễ tìm không?",
        "worked_example": "Xem nhé: ảnh bãi biển do dì chụp khi đi chơi và kể cho em, nên em biết ai làm ra nó ✅. Ảnh con voi hồng do người lạ gửi: kiểm tra đã 🔍."
      }
    },
    "activity": {
      "mode": "sort",
      "bins": [
        {
          "id": "know",
          "label": "I know who made it",
          "means": "Someone you know, or a name on it",
          "translations": {
            "fr": {
              "label": "Je sais qui l’a fait",
              "means": "Quelqu’un que tu connais, ou un nom dessus"
            },
            "vi": {
              "label": "Em biết ai làm ra",
              "means": "Người em quen, hoặc có ghi tên"
            }
          }
        },
        {
          "id": "check",
          "label": "Check first",
          "means": "No name, or something very strange",
          "translations": {
            "fr": {
              "label": "Vérifie d’abord",
              "means": "Pas de nom, ou quelque chose de très bizarre"
            },
            "vi": {
              "label": "Kiểm tra đã",
              "means": "Không có tên, hoặc rất kỳ lạ"
            }
          }
        }
      ],
      "cards": [
        {
          "id": "flying-cat",
          "emoji": "🐱",
          "bin": "check",
          "label": "A video of a cat flying a plane",
          "why": "Cats can’t fly planes. Somebody made this on a computer.",
          "translations": {
            "fr": {
              "label": "La vidéo d’un chat qui pilote un avion",
              "why": "Un chat ne pilote pas d’avion. Quelqu’un a créé ça sur ordinateur."
            },
            "vi": {
              "label": "Video mèo lái máy bay",
              "why": "Mèo không lái được máy bay. Có người tạo ra bằng máy tính."
            }
          }
        },
        {
          "id": "class-drawing",
          "emoji": "🖍️",
          "bin": "know",
          "label": "A drawing your friend made in class",
          "why": "You saw your friend draw it.",
          "translations": {
            "fr": {
              "label": "Un dessin fait par ton amie en classe",
              "why": "Tu as vu ton amie le dessiner."
            },
            "vi": {
              "label": "Bức vẽ bạn em vẽ ở lớp",
              "why": "Em đã thấy bạn vẽ nó."
            }
          }
        },
        {
          "id": "no-name",
          "emoji": "❓",
          "bin": "check",
          "label": "A scary message with no name",
          "why": "No name? Show it to a grown-up before you believe it.",
          "translations": {
            "fr": {
              "label": "Un message qui fait peur, sans nom",
              "why": "Pas de nom ? Montre-le à un adulte avant d’y croire."
            },
            "vi": {
              "label": "Tin nhắn đáng sợ không ghi tên",
              "why": "Không có tên? Đưa người lớn xem trước khi tin."
            }
          }
        },
        {
          "id": "family-photo",
          "emoji": "📷",
          "bin": "know",
          "label": "A photo Grandpa took of you",
          "why": "You were there and you know who took it.",
          "translations": {
            "fr": {
              "label": "Une photo de toi prise par Papi",
              "why": "Tu étais là et tu sais qui l’a prise."
            },
            "vi": {
              "label": "Ảnh ông chụp em",
              "why": "Em ở đó và biết ai chụp."
            }
          }
        },
        {
          "id": "free-toys",
          "emoji": "🎁",
          "bin": "check",
          "label": "A pop-up that says “You won 100 toys!”",
          "why": "It wants you to tap. Call a grown-up first.",
          "translations": {
            "fr": {
              "label": "Une fenêtre qui dit « Tu as gagné 100 jouets ! »",
              "why": "Elle veut que tu cliques. Appelle d’abord un adulte."
            },
            "vi": {
              "label": "Cửa sổ hiện “Bạn trúng 100 đồ chơi!”",
              "why": "Nó muốn em bấm vào. Hãy gọi người lớn trước."
            }
          }
        },
        {
          "id": "library-book",
          "emoji": "📗",
          "bin": "know",
          "label": "A library book with the writer’s name",
          "why": "The name on the cover tells you who wrote it.",
          "translations": {
            "fr": {
              "label": "Un livre avec le nom de l’auteur",
              "why": "Le nom sur la couverture dit qui l’a écrit."
            },
            "vi": {
              "label": "Sách thư viện có tên tác giả",
              "why": "Tên trên bìa cho biết ai viết."
            }
          }
        }
      ]
    },
    "learning": {
      "prediction": null,
      "what_ifs": [
        {
          "id": "everyone-says",
          "label": "What if all your friends believe it?",
          "question": "Does that make the flying cat real?",
          "why": "Many people can be wrong together. Still check.",
          "translations": {
            "fr": {
              "label": "Et si tous tes amis y croient ?",
              "question": "Le chat volant devient-il vrai ?",
              "why": "Beaucoup de gens peuvent se tromper ensemble. Vérifie quand même."
            },
            "vi": {
              "label": "Nếu bạn nào cũng tin thì sao?",
              "question": "Mèo bay có thành thật không?",
              "why": "Nhiều người có thể cùng nhầm. Vẫn phải kiểm tra."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "Yes, now it is real",
              "translations": {
                "fr": {
                  "text": "Oui, maintenant c’est vrai"
                },
                "vi": {
                  "text": "Có, giờ là thật"
                }
              }
            },
            {
              "id": "b",
              "correct": true,
              "text": "No, we still check",
              "translations": {
                "fr": {
                  "text": "Non, on vérifie quand même"
                },
                "vi": {
                  "text": "Không, vẫn phải kiểm tra"
                }
              }
            }
          ],
          "state": null
        },
        {
          "id": "funny-fake",
          "label": "What if it is only a joke?",
          "question": "Can you enjoy it and know it is not real?",
          "why": "Made-up things can be fun. Just tell people they are made up.",
          "translations": {
            "fr": {
              "label": "Et si c’est juste une blague ?",
              "question": "Peux-tu en rire en sachant que c’est faux ?",
              "why": "Les choses inventées peuvent être drôles. Dis juste qu’elles sont inventées."
            },
            "vi": {
              "label": "Nếu đó chỉ là chuyện đùa?",
              "question": "Em có thể cười và vẫn biết nó không thật chứ?",
              "why": "Chuyện bịa có thể vui. Chỉ cần nói rõ đó là bịa."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": true,
              "text": "Yes, both!",
              "translations": {
                "fr": {
                  "text": "Oui, les deux !"
                },
                "vi": {
                  "text": "Được cả hai!"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "No, never laugh",
              "translations": {
                "fr": {
                  "text": "Non, il ne faut pas rire"
                },
                "vi": {
                  "text": "Không, cấm cười"
                }
              }
            }
          ],
          "state": null
        }
      ],
      "recall": [
        {
          "id": "best-question",
          "question": "What does a good picture detective ask?",
          "why": "Who made it tells you much more than how pretty it is.",
          "translations": {
            "fr": {
              "question": "Que demande un bon détective d’images ?",
              "why": "Savoir qui l’a faite t’apprend bien plus que sa beauté."
            },
            "vi": {
              "question": "Thám tử hình ảnh giỏi sẽ hỏi gì?",
              "why": "Biết ai làm ra nó quan trọng hơn là nó đẹp thế nào."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "“Is it colourful?”",
              "translations": {
                "fr": {
                  "text": "« Est-elle colorée ? »"
                },
                "vi": {
                  "text": "“Nó có nhiều màu không?”"
                }
              }
            },
            {
              "id": "b",
              "correct": true,
              "text": "“Who made it?”",
              "translations": {
                "fr": {
                  "text": "« Qui l’a faite ? »"
                },
                "vi": {
                  "text": "“Ai làm ra nó?”"
                }
              }
            }
          ]
        },
        {
          "id": "looks-real",
          "question": "It looks real. So is it true?",
          "why": "Computers can make very real-looking pictures.",
          "translations": {
            "fr": {
              "question": "Ça a l’air vrai. Alors c’est vrai ?",
              "why": "Les ordinateurs font des images qui ont l’air très vraies."
            },
            "vi": {
              "question": "Trông như thật. Vậy có đúng là thật?",
              "why": "Máy tính tạo được hình trông rất thật."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": true,
              "text": "Not always",
              "translations": {
                "fr": {
                  "text": "Pas toujours"
                },
                "vi": {
                  "text": "Không phải lúc nào cũng thật"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "Always",
              "translations": {
                "fr": {
                  "text": "Toujours"
                },
                "vi": {
                  "text": "Luôn luôn"
                }
              }
            }
          ]
        }
      ]
    },
    "practice": {
      "question": "Do you know who made this, or should you check first?",
      "translations": {
        "fr": {
          "question": "Sais-tu qui a fait ça, ou faut-il d’abord vérifier ?"
        },
        "vi": {
          "question": "Em biết ai làm ra cái này, hay cần kiểm tra đã?"
        }
      },
      "options": [
        {
          "id": "ok",
          "text": "I know who made it",
          "means": "Made by you or someone you know",
          "translations": {
            "fr": {
              "text": "Je sais qui l’a fait",
              "means": "Fait par toi ou par quelqu’un que tu connais"
            },
            "vi": {
              "text": "Em biết ai làm ra",
              "means": "Do em hoặc người em quen làm"
            }
          }
        },
        {
          "id": "check",
          "text": "Check first",
          "means": "No name, a stranger, or something very strange",
          "translations": {
            "fr": {
              "text": "Vérifie d’abord",
              "means": "Pas de nom, un inconnu ou quelque chose de très bizarre"
            },
            "vi": {
              "text": "Kiểm tra đã",
              "means": "Không có tên, người lạ, hoặc rất kỳ lạ"
            }
          }
        }
      ],
      "items": [
        {
          "id": "q1",
          "answer": "ok",
          "hint": "Look for a name.",
          "text": "A letter signed by your teacher",
          "why": "It has a name you know.",
          "translations": {
            "fr": {
              "text": "Une lettre signée par ta maîtresse",
              "why": "Elle porte un nom que tu connais.",
              "hint": "Cherche un nom."
            },
            "vi": {
              "text": "Lá thư có chữ ký của cô giáo",
              "why": "Thư có tên người em biết.",
              "hint": "Tìm xem có tên không."
            }
          }
        },
        {
          "id": "q2",
          "answer": "check",
          "hint": "Is it strange? Is there a name?",
          "text": "A photo of a fish with legs, no name",
          "why": "Strange and no name: check first.",
          "translations": {
            "fr": {
              "text": "La photo d’un poisson à pattes, sans nom",
              "why": "Bizarre et sans nom : vérifie d’abord.",
              "hint": "Est-ce bizarre ? Y a-t-il un nom ?"
            },
            "vi": {
              "text": "Ảnh con cá có chân, không ghi tên",
              "why": "Lạ và không có tên: kiểm tra đã.",
              "hint": "Có lạ không? Có tên không?"
            }
          }
        },
        {
          "id": "q3",
          "answer": "check",
          "hint": "Is it trying to scare you?",
          "text": "“Share this or you’ll have bad luck!”",
          "why": "It tries to scare you into sharing. Don’t.",
          "translations": {
            "fr": {
              "text": "« Partage ou tu auras malheur ! »",
              "why": "Ça veut te faire peur pour que tu partages. Ne le fais pas.",
              "hint": "Essaie-t-on de te faire peur ?"
            },
            "vi": {
              "text": "“Chia sẻ ngay kẻo gặp xui!”",
              "why": "Nó dọa để em chia sẻ. Đừng làm theo.",
              "hint": "Nó có đang dọa em không?"
            }
          }
        },
        {
          "id": "q4",
          "answer": "ok",
          "hint": null,
          "text": "A cake recipe Mum wrote down",
          "why": "You know who wrote it, and you can ask her.",
          "translations": {
            "fr": {
              "text": "Une recette de gâteau écrite par Maman",
              "why": "Tu sais qui l’a écrite et tu peux lui demander."
            },
            "vi": {
              "text": "Công thức bánh mẹ viết",
              "why": "Em biết ai viết và có thể hỏi mẹ."
            }
          }
        },
        {
          "id": "q5",
          "answer": "check",
          "hint": null,
          "text": "A voice message from a stranger",
          "why": "Computers can copy voices. Show a grown-up.",
          "translations": {
            "fr": {
              "text": "Un message vocal d’un inconnu",
              "why": "Les ordinateurs peuvent imiter des voix. Montre-le à un adulte."
            },
            "vi": {
              "text": "Tin nhắn thoại của người lạ",
              "why": "Máy tính có thể bắt chước giọng nói. Đưa người lớn nghe."
            }
          }
        },
        {
          "id": "q6",
          "answer": "ok",
          "hint": null,
          "text": "A video you filmed with your sister",
          "why": "You made it yourself!",
          "translations": {
            "fr": {
              "text": "Une vidéo filmée avec ta sœur",
              "why": "C’est toi qui l’as faite !"
            },
            "vi": {
              "text": "Video em quay cùng chị",
              "why": "Chính em làm ra nó!"
            }
          }
        },
        {
          "id": "q7",
          "answer": "check",
          "hint": null,
          "text": "A photo of snow on a sunny beach",
          "why": "It could be true or made up. Find out who took it.",
          "translations": {
            "fr": {
              "text": "Une photo de neige sur une plage au soleil",
              "why": "C’est peut-être vrai, peut-être inventé. Cherche qui l’a prise."
            },
            "vi": {
              "text": "Ảnh tuyết trên bãi biển nắng",
              "why": "Có thể thật, có thể bịa. Hãy tìm xem ai chụp."
            }
          }
        },
        {
          "id": "q8",
          "answer": "check",
          "hint": null,
          "text": "A talking baby on a video",
          "why": "Somebody changed the video to be funny.",
          "translations": {
            "fr": {
              "text": "Un bébé qui parle comme un grand en vidéo",
              "why": "Quelqu’un a modifié la vidéo pour faire rire."
            },
            "vi": {
              "text": "Video em bé nói như người lớn",
              "why": "Có người chỉnh sửa video cho vui."
            }
          }
        }
      ]
    }
  },
  {
    "slug": "keep-it-or-share-it",
    "level": "primary",
    "unit": 4,
    "number": 5,
    "mode": "sort",
    "minutes": 5,
    "worked_example": "Look, like traffic lights: “I like blue” 🟢 is fine to say. “Can I send my photo?” 🟡 ask a grown-up. “My password is…” 🔴 never!",
    "title": "Keep it or share it?",
    "summary": "Learn which things about you are fine to tell an app.",
    "goal": "Know what you can tell an app, when to ask a grown-up, and what to keep private.",
    "task": "An app wants to know each of these things. What should you do? Sort all 6 cards.",
    "hook": "A friendly game asks, “What’s your name? Where do you live?” Should you answer?",
    "big_idea": "Apps can keep what you type. Things that show who you are or where you are stay private. If you aren’t sure, stop and ask a grown-up.",
    "mission": "Draw a traffic light. Write or draw one thing next to each colour: share, ask, keep. Put it near the tablet.",
    "translations": {
      "fr": {
        "title": "Je garde ou je partage ?",
        "summary": "Apprends ce que tu peux dire de toi à une appli.",
        "goal": "Savoir ce que tu peux dire à une appli, quand demander à un adulte et quoi garder pour toi.",
        "task": "Une appli veut savoir chacune de ces choses. Que fais-tu ? Trie les 6 cartes.",
        "hook": "Un jeu rigolo te demande : « Comment tu t’appelles ? Où habites-tu ? » Dois-tu répondre ?",
        "big_idea": "Les applis peuvent garder ce que tu écris. Ce qui montre qui tu es ou où tu es reste privé. Si tu hésites, arrête-toi et demande à un adulte.",
        "mission": "Dessine un feu tricolore. Près de chaque couleur, écris ou dessine une chose : je partage, je demande, je garde. Mets-le près de la tablette.",
        "worked_example": "Regarde, comme un feu : « J’aime le bleu » 🟢 tu peux le dire. « J’envoie ma photo ? » 🟡 demande à un adulte. « Mon mot de passe est… » 🔴 jamais !"
      },
      "vi": {
        "title": "Giữ kín hay chia sẻ?",
        "summary": "Học xem điều gì về em có thể nói với ứng dụng.",
        "goal": "Biết điều gì nói được với ứng dụng, khi nào cần hỏi người lớn, điều gì phải giữ kín.",
        "task": "Một ứng dụng muốn biết những điều này. Em nên làm gì? Xếp cả 6 thẻ.",
        "hook": "Một trò chơi vui vẻ hỏi: “Bạn tên gì? Nhà ở đâu?” Em có nên trả lời không?",
        "big_idea": "Ứng dụng có thể lưu lại điều em gõ. Những gì cho biết em là ai hoặc ở đâu thì giữ kín. Nếu không chắc, dừng lại và hỏi người lớn.",
        "mission": "Vẽ một cột đèn giao thông. Cạnh mỗi màu, viết hoặc vẽ một điều: chia sẻ, hỏi, giữ kín. Đặt gần máy tính bảng.",
        "worked_example": "Xem nhé, giống đèn giao thông: “Tớ thích màu xanh” 🟢 nói được. “Gửi ảnh tớ nhé?” 🟡 hỏi người lớn. “Mật khẩu của tớ là…” 🔴 không bao giờ!"
      }
    },
    "activity": {
      "mode": "sort",
      "bins": [
        {
          "id": "share",
          "label": "🟢 OK to tell",
          "means": "It doesn’t show who or where you are",
          "translations": {
            "fr": {
              "label": "🟢 Je peux le dire",
              "means": "Ça ne montre ni qui tu es ni où tu es"
            },
            "vi": {
              "label": "🟢 Nói được",
              "means": "Không cho biết em là ai, ở đâu"
            }
          }
        },
        {
          "id": "ask",
          "label": "🟡 Ask a grown-up",
          "means": "Your face, or joining something",
          "translations": {
            "fr": {
              "label": "🟡 Je demande à un adulte",
              "means": "Ton visage, ou une inscription"
            },
            "vi": {
              "label": "🟡 Hỏi người lớn",
              "means": "Khuôn mặt, hoặc đăng ký tham gia"
            }
          }
        },
        {
          "id": "keep",
          "label": "🔴 Keep it private",
          "means": "Somebody could find you or use your account",
          "translations": {
            "fr": {
              "label": "🔴 Je garde pour moi",
              "means": "Quelqu’un pourrait te trouver ou utiliser ton compte"
            },
            "vi": {
              "label": "🔴 Giữ kín",
              "means": "Người khác có thể tìm ra em hoặc dùng tài khoản của em"
            }
          }
        }
      ],
      "cards": [
        {
          "id": "face-photo",
          "emoji": "🤳",
          "bin": "ask",
          "label": "A photo of my face",
          "why": "A photo shows who you are. Ask a grown-up first.",
          "translations": {
            "fr": {
              "label": "Une photo de mon visage",
              "why": "Une photo montre qui tu es. Demande d’abord à un adulte."
            },
            "vi": {
              "label": "Ảnh khuôn mặt em",
              "why": "Ảnh cho biết em là ai. Hỏi người lớn trước."
            }
          }
        },
        {
          "id": "password",
          "emoji": "🔑",
          "bin": "keep",
          "label": "My password",
          "why": "A password is like a house key. Don’t give it away.",
          "translations": {
            "fr": {
              "label": "Mon mot de passe",
              "why": "Un mot de passe, c’est comme une clé. Ne le donne pas."
            },
            "vi": {
              "label": "Mật khẩu của em",
              "why": "Mật khẩu giống chìa khóa nhà. Đừng đưa cho ai."
            }
          }
        },
        {
          "id": "new-game",
          "emoji": "🎮",
          "bin": "ask",
          "label": "Joining a new game",
          "why": "A grown-up can check if the game is safe for your age.",
          "translations": {
            "fr": {
              "label": "M’inscrire à un nouveau jeu",
              "why": "Un adulte peut vérifier si le jeu convient à ton âge."
            },
            "vi": {
              "label": "Đăng ký trò chơi mới",
              "why": "Người lớn sẽ xem trò chơi có hợp tuổi em không."
            }
          }
        },
        {
          "id": "animal",
          "emoji": "🦁",
          "bin": "share",
          "label": "The animal I like best",
          "why": "Saying you like lions is fine.",
          "translations": {
            "fr": {
              "label": "Mon animal préféré",
              "why": "Dire que tu aimes les lions, c’est bon."
            },
            "vi": {
              "label": "Con vật em thích nhất",
              "why": "Nói em thích sư tử thì không sao."
            }
          }
        },
        {
          "id": "colour",
          "emoji": "🎨",
          "bin": "share",
          "label": "My favourite colour",
          "why": "Lots of people like the same colour. It doesn’t show who you are.",
          "translations": {
            "fr": {
              "label": "Ma couleur préférée",
              "why": "Beaucoup de gens aiment la même couleur. Ça ne dit pas qui tu es."
            },
            "vi": {
              "label": "Màu em thích",
              "why": "Nhiều người thích cùng một màu. Nó không cho biết em là ai."
            }
          }
        },
        {
          "id": "address",
          "emoji": "🏠",
          "bin": "keep",
          "label": "Where I live",
          "why": "Your address shows where to find you.",
          "translations": {
            "fr": {
              "label": "Où j’habite",
              "why": "Ton adresse dit où te trouver."
            },
            "vi": {
              "label": "Nhà em ở đâu",
              "why": "Địa chỉ cho biết tìm em ở đâu."
            }
          }
        }
      ]
    },
    "learning": {
      "prediction": null,
      "what_ifs": [
        {
          "id": "kind-bot",
          "label": "What if the app is very kind?",
          "question": "Can you tell it where you live?",
          "why": "Kind words don’t make it safe. Your address stays private.",
          "translations": {
            "fr": {
              "label": "Et si l’appli est très gentille ?",
              "question": "Peux-tu lui dire où tu habites ?",
              "why": "Des mots gentils ne la rendent pas sûre. Ton adresse reste privée."
            },
            "vi": {
              "label": "Nếu ứng dụng rất dễ thương thì sao?",
              "question": "Em nói nhà ở đâu được không?",
              "why": "Lời dễ thương không có nghĩa là an toàn. Địa chỉ phải giữ kín."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "Yes, it is kind",
              "translations": {
                "fr": {
                  "text": "Oui, elle est gentille"
                },
                "vi": {
                  "text": "Được, nó tốt bụng"
                }
              }
            },
            {
              "id": "b",
              "correct": true,
              "text": "No, still private",
              "translations": {
                "fr": {
                  "text": "Non, c’est toujours privé"
                },
                "vi": {
                  "text": "Không, vẫn giữ kín"
                }
              }
            }
          ],
          "state": null
        },
        {
          "id": "already-told",
          "label": "What if you already told it your name?",
          "question": "What is the best thing to do?",
          "why": "Telling a grown-up is brave, and they can help you fix it.",
          "translations": {
            "fr": {
              "label": "Et si tu lui as déjà dit ton nom ?",
              "question": "Que faire de mieux ?",
              "why": "En parler à un adulte est courageux, et il peut t’aider."
            },
            "vi": {
              "label": "Nếu em lỡ nói tên rồi thì sao?",
              "question": "Nên làm gì nhất?",
              "why": "Kể với người lớn là dũng cảm, và họ sẽ giúp em."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": true,
              "text": "Tell a grown-up",
              "translations": {
                "fr": {
                  "text": "Le dire à un adulte"
                },
                "vi": {
                  "text": "Kể với người lớn"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "Keep it a secret",
              "translations": {
                "fr": {
                  "text": "Garder le secret"
                },
                "vi": {
                  "text": "Giấu đi"
                }
              }
            }
          ],
          "state": null
        }
      ],
      "recall": [
        {
          "id": "never-tell",
          "question": "Which one do you never tell an app friend?",
          "why": "A password is only for you and your family.",
          "translations": {
            "fr": {
              "question": "Que ne dis-tu jamais à un ami d’appli ?",
              "why": "Un mot de passe, c’est pour toi et ta famille."
            },
            "vi": {
              "question": "Điều nào không bao giờ nói với bạn trong ứng dụng?",
              "why": "Mật khẩu chỉ dành cho em và gia đình."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "My favourite fruit",
              "translations": {
                "fr": {
                  "text": "Mon fruit préféré"
                },
                "vi": {
                  "text": "Trái cây em thích"
                }
              }
            },
            {
              "id": "b",
              "correct": true,
              "text": "My password",
              "translations": {
                "fr": {
                  "text": "Mon mot de passe"
                },
                "vi": {
                  "text": "Mật khẩu của em"
                }
              }
            }
          ]
        },
        {
          "id": "not-sure",
          "question": "You aren’t sure. What do you do?",
          "why": "Stopping and asking is always a good choice.",
          "translations": {
            "fr": {
              "question": "Tu hésites. Que fais-tu ?",
              "why": "S’arrêter et demander, c’est toujours bien."
            },
            "vi": {
              "question": "Em không chắc. Em làm gì?",
              "why": "Dừng lại và hỏi luôn là lựa chọn tốt."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": true,
              "text": "Stop and ask",
              "translations": {
                "fr": {
                  "text": "Je m’arrête et je demande"
                },
                "vi": {
                  "text": "Dừng lại và hỏi"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "Tap yes fast",
              "translations": {
                "fr": {
                  "text": "Je clique vite sur oui"
                },
                "vi": {
                  "text": "Bấm đồng ý thật nhanh"
                }
              }
            }
          ]
        }
      ]
    },
    "practice": {
      "question": "An app is involved here. What should you do?",
      "translations": {
        "fr": {
          "question": "Une appli est en jeu ici. Que fais-tu ?"
        },
        "vi": {
          "question": "Ở đây có một ứng dụng. Em nên làm gì?"
        }
      },
      "options": [
        {
          "id": "share",
          "text": "🟢 OK to tell",
          "means": "It doesn’t show who or where you are",
          "translations": {
            "fr": {
              "text": "🟢 Je peux le dire",
              "means": "Ça ne montre ni qui tu es ni où tu es"
            },
            "vi": {
              "text": "🟢 Nói được",
              "means": "Không cho biết em là ai, ở đâu"
            }
          }
        },
        {
          "id": "ask",
          "text": "🟡 Ask",
          "means": "Your face, a camera, joining or buying",
          "translations": {
            "fr": {
              "text": "🟡 Je demande",
              "means": "Ton visage, la caméra, s’inscrire ou acheter"
            },
            "vi": {
              "text": "🟡 Hỏi",
              "means": "Khuôn mặt, máy ảnh, đăng ký hoặc mua đồ"
            }
          }
        },
        {
          "id": "keep",
          "text": "🔴 Keep private",
          "means": "Passwords, places, phone numbers",
          "translations": {
            "fr": {
              "text": "🔴 Je garde",
              "means": "Mots de passe, lieux, numéros de téléphone"
            },
            "vi": {
              "text": "🔴 Giữ kín",
              "means": "Mật khẩu, địa điểm, số điện thoại"
            }
          }
        }
      ],
      "items": [
        {
          "id": "q1",
          "answer": "keep",
          "hint": "Could somebody find you with it?",
          "text": "The name of my school",
          "why": "It shows where you are every day.",
          "translations": {
            "fr": {
              "text": "Le nom de mon école",
              "why": "Il dit où tu es chaque jour.",
              "hint": "Pourrait-on te trouver avec ça ?"
            },
            "vi": {
              "text": "Tên trường của em",
              "why": "Nó cho biết mỗi ngày em ở đâu.",
              "hint": "Có ai tìm được em nhờ nó không?"
            }
          }
        },
        {
          "id": "q2",
          "answer": "share",
          "hint": "Does it show who you are?",
          "text": "I like pancakes",
          "why": "That is fine. It doesn’t say who you are.",
          "translations": {
            "fr": {
              "text": "J’aime les crêpes",
              "why": "C’est bon. Ça ne dit pas qui tu es.",
              "hint": "Est-ce que ça dit qui tu es ?"
            },
            "vi": {
              "text": "Em thích bánh kếp",
              "why": "Được. Nó không cho biết em là ai.",
              "hint": "Nó có cho biết em là ai không?"
            }
          }
        },
        {
          "id": "q3",
          "answer": "ask",
          "hint": "Is the app asking for permission?",
          "text": "A game wants to use the camera",
          "why": "A grown-up can decide if it really needs the camera.",
          "translations": {
            "fr": {
              "text": "Un jeu veut utiliser la caméra",
              "why": "Un adulte décidera si c’est vraiment utile.",
              "hint": "L’appli demande-t-elle une autorisation ?"
            },
            "vi": {
              "text": "Trò chơi muốn dùng máy ảnh",
              "why": "Người lớn sẽ xem nó có cần máy ảnh thật không.",
              "hint": "Ứng dụng có đang xin phép không?"
            }
          }
        },
        {
          "id": "q4",
          "answer": "keep",
          "hint": null,
          "text": "Mum’s phone number",
          "why": "Other people’s details are private too.",
          "translations": {
            "fr": {
              "text": "Le numéro de Maman",
              "why": "Les informations des autres sont privées aussi."
            },
            "vi": {
              "text": "Số điện thoại của mẹ",
              "why": "Thông tin của người khác cũng phải giữ kín."
            }
          }
        },
        {
          "id": "q5",
          "answer": "share",
          "hint": null,
          "text": "I can count to 100",
          "why": "Many children can. It is fine to tell.",
          "translations": {
            "fr": {
              "text": "Je sais compter jusqu’à 100",
              "why": "Beaucoup d’enfants savent. Tu peux le dire."
            },
            "vi": {
              "text": "Em đếm được đến 100",
              "why": "Nhiều bạn làm được. Nói cũng không sao."
            }
          }
        },
        {
          "id": "q6",
          "answer": "ask",
          "hint": null,
          "text": "Sending a video of me dancing",
          "why": "It shows your face, so ask first.",
          "translations": {
            "fr": {
              "text": "Envoyer une vidéo de moi qui danse",
              "why": "On voit ton visage : demande d’abord."
            },
            "vi": {
              "text": "Gửi video em nhảy múa",
              "why": "Video có mặt em nên hỏi trước."
            }
          }
        },
        {
          "id": "q7",
          "answer": "keep",
          "hint": null,
          "text": "We are away on holiday and the house is empty",
          "why": "Strangers shouldn’t know your home is empty.",
          "translations": {
            "fr": {
              "text": "On est en vacances et la maison est vide",
              "why": "Des inconnus ne doivent pas savoir que la maison est vide."
            },
            "vi": {
              "text": "Cả nhà đi chơi, nhà không có ai",
              "why": "Người lạ không nên biết nhà em không có ai."
            }
          }
        },
        {
          "id": "q8",
          "answer": "ask",
          "hint": null,
          "text": "The app says “Buy now?”",
          "why": "Buying costs real money. Ask first.",
          "translations": {
            "fr": {
              "text": "L’appli dit « Acheter ? »",
              "why": "Acheter coûte du vrai argent. Demande d’abord."
            },
            "vi": {
              "text": "Ứng dụng hỏi “Mua ngay?”",
              "why": "Mua là tốn tiền thật. Hỏi trước."
            }
          }
        }
      ]
    }
  },
  {
    "slug": "the-picky-robot",
    "level": "primary",
    "unit": 5,
    "number": 6,
    "mode": "train",
    "minutes": 5,
    "worked_example": "Look: the robot saw 2 big dogs and 2 small cats. So it thinks “small means cat” 🐱. Show it a small dog 🐶 and it learns that dogs can be small too.",
    "title": "The picky robot",
    "summary": "A robot gets small dogs wrong. Find out why and help it.",
    "goal": "See why a robot can be unfair, and how new examples help.",
    "task": "The robot gets small dogs wrong. Add the pictures it is missing, then test it until all 6 pets are right.",
    "hook": "At the pet party, the robot lets in big dogs but says small dogs are cats! Is that fair?",
    "big_idea": "A robot learns only from what it sees. If somebody is left out of the pictures, the robot gets them wrong. That isn’t fair, and people can fix it by showing everybody.",
    "mission": "Look at a picture book with your family. Who is in the pictures? Is anybody missing? Draw the one who is missing.",
    "translations": {
      "fr": {
        "title": "Le robot difficile",
        "summary": "Un robot se trompe sur les petits chiens. Trouve pourquoi et aide-le.",
        "goal": "Voir pourquoi un robot peut être injuste et comment de nouveaux exemples l’aident.",
        "task": "Le robot se trompe sur les petits chiens. Ajoute les images qui manquent, puis teste jusqu’à ce que les 6 animaux soient justes.",
        "hook": "À la fête des animaux, le robot fait entrer les grands chiens mais dit que les petits sont des chats ! C’est juste ?",
        "big_idea": "Un robot apprend seulement de ce qu’il voit. Si quelqu’un manque dans les images, il se trompe sur lui. Ce n’est pas juste, et on peut corriger en montrant tout le monde.",
        "mission": "Regarde un livre d’images en famille. Qui est dans les images ? Manque-t-il quelqu’un ? Dessine qui manque.",
        "worked_example": "Regarde : le robot a vu 2 grands chiens et 2 petits chats. Il pense donc « petit = chat » 🐱. Montre-lui un petit chien 🐶 et il apprend qu’un chien peut être petit."
      },
      "vi": {
        "title": "Rô-bốt khó tính",
        "summary": "Rô-bốt nhận nhầm chó nhỏ. Tìm lý do và giúp nó.",
        "goal": "Thấy vì sao rô-bốt có thể không công bằng, và ví dụ mới giúp nó thế nào.",
        "task": "Rô-bốt nhận nhầm chó nhỏ. Thêm những hình còn thiếu, rồi kiểm tra đến khi đúng cả 6 con vật.",
        "hook": "Ở bữa tiệc thú cưng, rô-bốt cho chó to vào nhưng bảo chó nhỏ là mèo! Thế có công bằng không?",
        "big_idea": "Rô-bốt chỉ học từ những gì nó thấy. Nếu thiếu ai trong hình, nó sẽ nhận nhầm bạn đó. Thế là không công bằng, và con người sửa được bằng cách cho nó xem đủ mọi bạn.",
        "mission": "Cùng gia đình xem một cuốn sách tranh. Trong tranh có ai? Có thiếu ai không? Hãy vẽ thêm người bị thiếu.",
        "worked_example": "Xem nhé: rô-bốt thấy 2 chó to và 2 mèo nhỏ. Nên nó nghĩ “nhỏ là mèo” 🐱. Cho nó xem chó nhỏ 🐶 thì nó học được chó cũng có thể nhỏ."
      }
    },
    "activity": {
      "mode": "train",
      "classes": [
        {
          "id": "dog",
          "emoji": "🐶",
          "label": "Dog",
          "translations": {
            "fr": {
              "label": "Chien"
            },
            "vi": {
              "label": "Chó"
            }
          }
        },
        {
          "id": "cat",
          "emoji": "🐱",
          "label": "Cat",
          "translations": {
            "fr": {
              "label": "Chat"
            },
            "vi": {
              "label": "Mèo"
            }
          }
        }
      ],
      "examples": [
        {
          "id": "dog-big",
          "emoji": "🐕",
          "answer": "dog",
          "features": [
            9,
            6
          ],
          "label": "Big dog",
          "translations": {
            "fr": {
              "label": "Grand chien"
            },
            "vi": {
              "label": "Chó to"
            }
          }
        },
        {
          "id": "dog-golden",
          "emoji": "🦮",
          "answer": "dog",
          "features": [
            8,
            7
          ],
          "label": "Big golden dog",
          "translations": {
            "fr": {
              "label": "Grand chien doré"
            },
            "vi": {
              "label": "Chó vàng to"
            }
          }
        },
        {
          "id": "cat-small",
          "emoji": "🐈",
          "answer": "cat",
          "features": [
            2,
            1
          ],
          "label": "Small cat",
          "translations": {
            "fr": {
              "label": "Petit chat"
            },
            "vi": {
              "label": "Mèo nhỏ"
            }
          }
        },
        {
          "id": "cat-kitten",
          "emoji": "🐱",
          "answer": "cat",
          "features": [
            1,
            1
          ],
          "label": "Kitten",
          "translations": {
            "fr": {
              "label": "Chaton"
            },
            "vi": {
              "label": "Mèo con"
            }
          }
        },
        {
          "id": "cat-grey",
          "emoji": "🐈",
          "answer": "cat",
          "features": [
            3,
            1
          ],
          "label": "Grey cat",
          "translations": {
            "fr": {
              "label": "Chat gris"
            },
            "vi": {
              "label": "Mèo xám"
            }
          }
        },
        {
          "id": "dog-pug",
          "emoji": "🐶",
          "answer": "dog",
          "features": [
            2,
            4
          ],
          "label": "Small dog",
          "translations": {
            "fr": {
              "label": "Petit chien"
            },
            "vi": {
              "label": "Chó nhỏ"
            }
          }
        },
        {
          "id": "dog-sausage",
          "emoji": "🐕",
          "answer": "dog",
          "features": [
            3,
            4
          ],
          "label": "Small long dog",
          "translations": {
            "fr": {
              "label": "Petit chien tout long"
            },
            "vi": {
              "label": "Chó nhỏ thân dài"
            }
          }
        }
      ],
      "tests": [
        {
          "id": "guest-husky",
          "emoji": "🐺",
          "answer": "dog",
          "features": [
            8,
            6
          ],
          "label": "A big snow dog",
          "translations": {
            "fr": {
              "label": "Un grand chien de neige"
            },
            "vi": {
              "label": "Chó tuyết to"
            }
          }
        },
        {
          "id": "guest-tiny-dog",
          "emoji": "🐶",
          "answer": "dog",
          "features": [
            2,
            3
          ],
          "label": "A tiny dog",
          "translations": {
            "fr": {
              "label": "Un tout petit chien"
            },
            "vi": {
              "label": "Chó tí hon"
            }
          }
        },
        {
          "id": "guest-kitten",
          "emoji": "🐱",
          "answer": "cat",
          "features": [
            1,
            1
          ],
          "label": "A sleepy kitten",
          "translations": {
            "fr": {
              "label": "Un chaton endormi"
            },
            "vi": {
              "label": "Mèo con buồn ngủ"
            }
          }
        },
        {
          "id": "guest-bulldog",
          "emoji": "🐕",
          "answer": "dog",
          "features": [
            6,
            4
          ],
          "label": "A strong dog",
          "translations": {
            "fr": {
              "label": "Un chien costaud"
            },
            "vi": {
              "label": "Chó khỏe"
            }
          }
        },
        {
          "id": "guest-terrier",
          "emoji": "🐕",
          "answer": "dog",
          "features": [
            3,
            4
          ],
          "label": "A small brown dog",
          "translations": {
            "fr": {
              "label": "Un petit chien brun"
            },
            "vi": {
              "label": "Chó nâu nhỏ"
            }
          }
        },
        {
          "id": "guest-big-cat",
          "emoji": "🐈",
          "answer": "cat",
          "features": [
            5,
            1
          ],
          "label": "A big fluffy cat",
          "translations": {
            "fr": {
              "label": "Un gros chat tout doux"
            },
            "vi": {
              "label": "Mèo lông xù to"
            }
          }
        }
      ],
      "start": [
        "dog-big",
        "dog-golden",
        "cat-small",
        "cat-kitten"
      ],
      "target": 6
    },
    "learning": {
      "prediction": null,
      "what_ifs": [
        {
          "id": "only-dogs",
          "label": "What if we show only dogs?",
          "question": "What will the robot call the kitten?",
          "why": "It never met a cat, so now the cats are left out.",
          "translations": {
            "fr": {
              "label": "Et si on montre seulement des chiens ?",
              "question": "Comment le robot appellera-t-il le chaton ?",
              "why": "Il n’a jamais vu de chat : maintenant ce sont les chats qu’on oublie."
            },
            "vi": {
              "label": "Nếu chỉ cho xem chó thì sao?",
              "question": "Rô-bốt sẽ gọi mèo con là gì?",
              "why": "Nó chưa gặp mèo bao giờ, nên giờ mèo lại bị bỏ quên."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "A cat",
              "translations": {
                "fr": {
                  "text": "Un chat"
                },
                "vi": {
                  "text": "Mèo"
                }
              }
            },
            {
              "id": "b",
              "correct": true,
              "text": "A dog",
              "translations": {
                "fr": {
                  "text": "Un chien"
                },
                "vi": {
                  "text": "Chó"
                }
              }
            }
          ],
          "state": {
            "mode": "train",
            "training": [
              "dog-big",
              "dog-pug"
            ],
            "tests": [
              [
                "dog-big",
                "dog-pug"
              ]
            ]
          }
        },
        {
          "id": "say-sorry",
          "label": "What if we only tell the robot “Be fair!”?",
          "question": "Will it fix itself?",
          "why": "It doesn’t know what fair means. People must show it better pictures.",
          "translations": {
            "fr": {
              "label": "Et si on dit juste au robot « Sois juste ! » ?",
              "question": "Va-t-il se corriger tout seul ?",
              "why": "Il ne sait pas ce que « juste » veut dire. C’est à nous de montrer de meilleures images."
            },
            "vi": {
              "label": "Nếu chỉ bảo rô-bốt “Hãy công bằng!” thì sao?",
              "question": "Nó có tự sửa không?",
              "why": "Nó không hiểu công bằng là gì. Con người phải cho nó xem hình tốt hơn."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": true,
              "text": "No, people must fix it",
              "translations": {
                "fr": {
                  "text": "Non, c’est à nous de le corriger"
                },
                "vi": {
                  "text": "Không, con người phải sửa"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "Yes, it will try hard",
              "translations": {
                "fr": {
                  "text": "Oui, il fera un effort"
                },
                "vi": {
                  "text": "Có, nó sẽ cố gắng"
                }
              }
            }
          ],
          "state": null
        }
      ],
      "recall": [
        {
          "id": "why-wrong",
          "question": "Why did the robot get small dogs wrong?",
          "why": "It had seen only big dogs.",
          "translations": {
            "fr": {
              "question": "Pourquoi le robot se trompait-il sur les petits chiens ?",
              "why": "Il n’avait vu que de grands chiens."
            },
            "vi": {
              "question": "Vì sao rô-bốt nhận nhầm chó nhỏ?",
              "why": "Nó chỉ mới thấy chó to."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "It was angry",
              "translations": {
                "fr": {
                  "text": "Il était fâché"
                },
                "vi": {
                  "text": "Nó đang giận"
                }
              }
            },
            {
              "id": "b",
              "correct": true,
              "text": "It never saw a small dog",
              "translations": {
                "fr": {
                  "text": "Il n’en avait jamais vu"
                },
                "vi": {
                  "text": "Nó chưa thấy chó nhỏ"
                }
              }
            }
          ]
        },
        {
          "id": "who-fixes",
          "question": "Who can make a robot fairer?",
          "why": "People choose what the robot learns from.",
          "translations": {
            "fr": {
              "question": "Qui peut rendre un robot plus juste ?",
              "why": "Ce sont les gens qui choisissent ce que le robot apprend."
            },
            "vi": {
              "question": "Ai làm cho rô-bốt công bằng hơn được?",
              "why": "Con người chọn rô-bốt học từ cái gì."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": true,
              "text": "People",
              "translations": {
                "fr": {
                  "text": "Les gens"
                },
                "vi": {
                  "text": "Con người"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "Nobody",
              "translations": {
                "fr": {
                  "text": "Personne"
                },
                "vi": {
                  "text": "Không ai cả"
                }
              }
            }
          ]
        }
      ]
    },
    "practice": {
      "question": "Is this fair to everybody?",
      "translations": {
        "fr": {
          "question": "Est-ce juste pour tout le monde ?"
        },
        "vi": {
          "question": "Điều này có công bằng với mọi người không?"
        }
      },
      "options": [
        {
          "id": "fair",
          "text": "Fair",
          "means": "Everybody is included or listened to",
          "translations": {
            "fr": {
              "text": "Juste",
              "means": "Tout le monde est inclus ou écouté"
            },
            "vi": {
              "text": "Công bằng",
              "means": "Ai cũng được tính đến hoặc lắng nghe"
            }
          }
        },
        {
          "id": "unfair",
          "text": "Not fair",
          "means": "Somebody is left out",
          "translations": {
            "fr": {
              "text": "Pas juste",
              "means": "Quelqu’un est oublié"
            },
            "vi": {
              "text": "Không công bằng",
              "means": "Có người bị bỏ quên"
            }
          }
        }
      ],
      "items": [
        {
          "id": "q1",
          "answer": "unfair",
          "hint": "Does it work for everybody?",
          "text": "A soap machine sees some children’s hands but not others’",
          "why": "It should work for every hand.",
          "translations": {
            "fr": {
              "text": "Un distributeur de savon voit les mains de certains enfants, pas d’autres",
              "why": "Il doit marcher pour toutes les mains.",
              "hint": "Est-ce que ça marche pour tous ?"
            },
            "vi": {
              "text": "Máy xà phòng nhận ra tay bạn này mà không nhận ra tay bạn kia",
              "why": "Nó phải dùng được với mọi bàn tay.",
              "hint": "Nó có dùng được cho mọi người không?"
            }
          }
        },
        {
          "id": "q2",
          "answer": "fair",
          "hint": "Who is in the pictures?",
          "text": "A robot that learned from children of many countries",
          "why": "Many children are in its pictures.",
          "translations": {
            "fr": {
              "text": "Un robot qui a appris avec des enfants de plein de pays",
              "why": "Beaucoup d’enfants sont dans ses images.",
              "hint": "Qui est dans les images ?"
            },
            "vi": {
              "text": "Rô-bốt học từ trẻ em nhiều nước",
              "why": "Trong hình của nó có nhiều bạn khác nhau.",
              "hint": "Trong hình có những ai?"
            }
          }
        },
        {
          "id": "q3",
          "answer": "unfair",
          "hint": "Is somebody left out?",
          "text": "A game where only boys can be the hero",
          "why": "Anybody can be a hero.",
          "translations": {
            "fr": {
              "text": "Un jeu où seuls les garçons sont des héros",
              "why": "Tout le monde peut être un héros.",
              "hint": "Quelqu’un est-il oublié ?"
            },
            "vi": {
              "text": "Trò chơi chỉ cho bạn trai làm anh hùng",
              "why": "Ai cũng có thể làm anh hùng.",
              "hint": "Có ai bị bỏ quên không?"
            }
          }
        },
        {
          "id": "q4",
          "answer": "fair",
          "hint": null,
          "text": "Testing the robot with big, small, old and young pets",
          "why": "Testing with everybody shows who it gets wrong.",
          "translations": {
            "fr": {
              "text": "Tester le robot avec des animaux grands, petits, vieux et jeunes",
              "why": "Tester avec tous montre sur qui il se trompe."
            },
            "vi": {
              "text": "Thử rô-bốt với thú cưng to, nhỏ, già, trẻ",
              "why": "Thử với tất cả mới biết nó nhầm ai."
            }
          }
        },
        {
          "id": "q5",
          "answer": "unfair",
          "hint": null,
          "text": "A voice toy that understands grown-ups but not children",
          "why": "It needs to hear children’s voices too.",
          "translations": {
            "fr": {
              "text": "Un jouet vocal qui comprend les adultes mais pas les enfants",
              "why": "Il doit aussi entendre des voix d’enfants."
            },
            "vi": {
              "text": "Đồ chơi giọng nói hiểu người lớn mà không hiểu trẻ em",
              "why": "Nó cần được nghe cả giọng trẻ em."
            }
          }
        },
        {
          "id": "q6",
          "answer": "fair",
          "hint": null,
          "text": "Asking “Who did we forget?”",
          "why": "That question helps everybody join in.",
          "translations": {
            "fr": {
              "text": "Demander « Qui a-t-on oublié ? »",
              "why": "Cette question aide à inclure tout le monde."
            },
            "vi": {
              "text": "Hỏi “Ta quên ai rồi?”",
              "why": "Câu hỏi đó giúp mọi người đều được góp mặt."
            }
          }
        },
        {
          "id": "q7",
          "answer": "unfair",
          "hint": null,
          "text": "A story app where all doctors look the same",
          "why": "Real doctors are all kinds of people.",
          "translations": {
            "fr": {
              "text": "Une appli où tous les médecins se ressemblent",
              "why": "Les vrais médecins sont très différents."
            },
            "vi": {
              "text": "Ứng dụng truyện mà bác sĩ nào cũng giống nhau",
              "why": "Bác sĩ ngoài đời có đủ mọi kiểu người."
            }
          }
        },
        {
          "id": "q8",
          "answer": "fair",
          "hint": null,
          "text": "Fixing the robot when a friend says it is wrong about them",
          "why": "Listening and fixing is how people make it fair.",
          "translations": {
            "fr": {
              "text": "Corriger le robot quand un ami dit qu’il se trompe sur lui",
              "why": "Écouter et corriger, c’est comme ça qu’on le rend juste."
            },
            "vi": {
              "text": "Sửa rô-bốt khi bạn nói nó nhận nhầm bạn",
              "why": "Lắng nghe và sửa là cách làm cho nó công bằng."
            }
          }
        }
      ]
    }
  },
  {
    "slug": "my-idea-ai-helps",
    "level": "primary",
    "unit": 6,
    "number": 7,
    "mode": "story",
    "minutes": 5,
    "worked_example": "Look: Mia wants a story about a shy dragon 🐉. That is her idea. AI offers 3 names and she picks one. She draws the dragon herself. It is Mia’s story, with some help.",
    "title": "My idea, AI’s help",
    "summary": "Make a story with Lam and keep it Lam’s own.",
    "goal": "Use AI as a helper and keep the ideas your own.",
    "task": "Help Lam make a story. In each of the 3 scenes, choose what keeps it Lam’s own.",
    "hook": "Lam typed 3 words and the computer wrote a whole story. Is it Lam’s story?",
    "big_idea": "AI can mix words and pictures very fast. Your ideas, feelings and choices come from you. Start with your own idea, choose what you like, and say when AI helped.",
    "mission": "Make a tiny story with paper and pencil, no screen. Read it to somebody. Which part came only from you?",
    "translations": {
      "fr": {
        "title": "Mon idée, l’aide de l’IA",
        "summary": "Crée une histoire avec Lam, et qu’elle reste la sienne.",
        "goal": "Utiliser l’IA comme une aide et garder tes propres idées.",
        "task": "Aide Lam à créer une histoire. Dans chacune des 3 scènes, choisis ce qui fait qu’elle reste la sienne.",
        "hook": "Lam a tapé 3 mots et l’ordinateur a écrit toute une histoire. Est-ce l’histoire de Lam ?",
        "big_idea": "L’IA mélange très vite des mots et des images. Tes idées, tes émotions et tes choix viennent de toi. Commence par ton idée, garde ce que tu aimes et dis quand l’IA t’a aidé.",
        "mission": "Crée une mini-histoire avec du papier et un crayon, sans écran. Lis-la à quelqu’un. Quelle partie vient seulement de toi ?",
        "worked_example": "Regarde : Mia veut une histoire de dragon timide 🐉. C’est son idée. L’IA propose 3 noms et elle en choisit un. Elle dessine le dragon elle-même. C’est l’histoire de Mia, avec un peu d’aide."
      },
      "vi": {
        "title": "Ý tưởng của em, AI giúp",
        "summary": "Cùng Lam làm truyện mà truyện vẫn là của Lam.",
        "goal": "Dùng AI để giúp mà ý tưởng vẫn là của em.",
        "task": "Giúp Lam làm truyện. Ở mỗi cảnh trong 3 cảnh, chọn cách để truyện vẫn là của Lam.",
        "hook": "Lam gõ 3 từ và máy tính viết cả câu chuyện. Đó có phải truyện của Lam không?",
        "big_idea": "AI ghép chữ và hình rất nhanh. Còn ý tưởng, cảm xúc và lựa chọn là của em. Hãy bắt đầu bằng ý của em, chọn điều em thích và nói rõ khi AI đã giúp.",
        "mission": "Làm một truyện thật ngắn bằng giấy bút, không màn hình. Đọc cho ai đó nghe. Phần nào chỉ mình em nghĩ ra?",
        "worked_example": "Xem nhé: Mia muốn truyện về chú rồng nhút nhát 🐉. Đó là ý của Mia. AI gợi ý 3 cái tên và Mia chọn một. Mia tự vẽ rồng. Đó là truyện của Mia, có chút trợ giúp."
      }
    },
    "activity": {
      "mode": "story",
      "scenes": [
        {
          "id": "start",
          "text": "Lam wants to make a story for Grandpa. How should it start?",
          "translations": {
            "fr": {
              "text": "Lam veut créer une histoire pour Papi. Comment commencer ?"
            },
            "vi": {
              "text": "Lam muốn làm truyện tặng ông. Nên bắt đầu thế nào?"
            }
          },
          "choices": [
            {
              "id": "a",
              "good": false,
              "text": "🤖 Type “make a story”",
              "result": "It wrote about a princess. Grandpa isn’t in it. Try again.",
              "translations": {
                "fr": {
                  "text": "🤖 Taper « fais une histoire »",
                  "result": "Elle a parlé d’une princesse. Papi n’y est pas. Essaie encore."
                },
                "vi": {
                  "text": "🤖 Gõ “viết truyện đi”",
                  "result": "Nó viết về công chúa. Chẳng có ông trong đó. Thử lại nhé."
                }
              }
            },
            {
              "id": "b",
              "good": true,
              "text": "💭 Think of something Grandpa loves",
              "result": "Lovely! Grandpa loves fishing. AI doesn’t know that, but Lam does.",
              "translations": {
                "fr": {
                  "text": "💭 Penser à ce que Papi aime",
                  "result": "Super ! Papi adore la pêche. L’IA ne le sait pas, mais Lam, oui."
                },
                "vi": {
                  "text": "💭 Nghĩ về điều ông thích",
                  "result": "Tuyệt! Ông thích câu cá. AI không biết điều đó, còn Lam thì biết."
                }
              }
            }
          ]
        },
        {
          "id": "choose",
          "text": "AI offers: “The fish can sing.” Lam likes talking fish better. What now?",
          "translations": {
            "fr": {
              "text": "L’IA propose : « Le poisson chante. » Lam préfère un poisson qui parle. Que faire ?"
            },
            "vi": {
              "text": "AI gợi ý: “Con cá biết hát.” Lam lại thích cá biết nói hơn. Giờ sao?"
            }
          },
          "choices": [
            {
              "id": "a",
              "good": true,
              "text": "✋ Keep Lam’s own idea",
              "result": "Yes! You can say no to AI. You are the boss.",
              "translations": {
                "fr": {
                  "text": "✋ Garder l’idée de Lam",
                  "result": "Oui ! Tu peux dire non à l’IA. C’est toi qui décides."
                },
                "vi": {
                  "text": "✋ Giữ ý của Lam",
                  "result": "Đúng! Em có thể nói không với AI. Em là người quyết định."
                }
              }
            },
            {
              "id": "b",
              "good": false,
              "text": "🤷 Use AI’s idea, it must be better",
              "result": "AI can’t know what Lam loves. Try again.",
              "translations": {
                "fr": {
                  "text": "🤷 Prendre l’idée de l’IA, sûrement meilleure",
                  "result": "L’IA ne sait pas ce que Lam aime. Essaie encore."
                },
                "vi": {
                  "text": "🤷 Dùng ý của AI, chắc hay hơn",
                  "result": "AI không biết Lam thích gì. Thử lại nhé."
                }
              }
            }
          ]
        },
        {
          "id": "tell",
          "text": "Grandpa asks, “Did you make this?” AI helped with one picture.",
          "translations": {
            "fr": {
              "text": "Papi demande : « C’est toi qui l’as fait ? » L’IA a aidé pour une image."
            },
            "vi": {
              "text": "Ông hỏi: “Cháu tự làm à?” AI đã giúp một bức hình."
            }
          },
          "choices": [
            {
              "id": "a",
              "good": false,
              "text": "🤫 “I did every bit alone”",
              "result": "That isn’t quite true. Try again.",
              "translations": {
                "fr": {
                  "text": "🤫 « J’ai tout fait tout seul »",
                  "result": "Ce n’est pas tout à fait vrai. Essaie encore."
                },
                "vi": {
                  "text": "🤫 “Cháu làm hết một mình”",
                  "result": "Chưa đúng sự thật lắm. Thử lại nhé."
                }
              }
            },
            {
              "id": "b",
              "good": true,
              "text": "😊 “Yes, and AI helped with one picture”",
              "result": "Honest and proud. Grandpa loves it!",
              "translations": {
                "fr": {
                  "text": "😊 « Oui, et l’IA m’a aidé pour une image »",
                  "result": "Honnête et fier. Papi adore !"
                },
                "vi": {
                  "text": "😊 “Vâng, AI giúp cháu một hình ạ”",
                  "result": "Vừa thật thà vừa tự hào. Ông rất thích!"
                }
              }
            }
          ]
        }
      ]
    },
    "learning": {
      "prediction": null,
      "what_ifs": [
        {
          "id": "same-words",
          "label": "What if 10 children type the same words?",
          "question": "Will the stories be special?",
          "why": "They will be a lot alike. Your own ideas make a story special.",
          "translations": {
            "fr": {
              "label": "Et si 10 enfants tapent les mêmes mots ?",
              "question": "Les histoires seront-elles spéciales ?",
              "why": "Elles se ressembleront beaucoup. Ce sont tes idées qui rendent une histoire spéciale."
            },
            "vi": {
              "label": "Nếu 10 bạn gõ cùng mấy từ đó thì sao?",
              "question": "Các truyện có đặc biệt không?",
              "why": "Chúng sẽ khá giống nhau. Chính ý tưởng của em làm truyện đặc biệt."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": true,
              "text": "No, a lot alike",
              "translations": {
                "fr": {
                  "text": "Non, très ressemblantes"
                },
                "vi": {
                  "text": "Không, khá giống nhau"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "Yes, all very special",
              "translations": {
                "fr": {
                  "text": "Oui, toutes très spéciales"
                },
                "vi": {
                  "text": "Có, truyện nào cũng đặc biệt"
                }
              }
            }
          ],
          "state": null
        },
        {
          "id": "no-computer",
          "label": "What if the computer is off?",
          "question": "Can Lam still make a story?",
          "why": "Stories come from people. Paper works very well!",
          "translations": {
            "fr": {
              "label": "Et si l’ordinateur est éteint ?",
              "question": "Lam peut-il encore créer une histoire ?",
              "why": "Les histoires viennent des gens. Le papier marche très bien !"
            },
            "vi": {
              "label": "Nếu máy tính tắt thì sao?",
              "question": "Lam vẫn làm truyện được chứ?",
              "why": "Truyện đến từ con người. Giấy cũng dùng rất tốt!"
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "No, never",
              "translations": {
                "fr": {
                  "text": "Non, jamais"
                },
                "vi": {
                  "text": "Không thể"
                }
              }
            },
            {
              "id": "b",
              "correct": true,
              "text": "Yes, of course",
              "translations": {
                "fr": {
                  "text": "Oui, bien sûr"
                },
                "vi": {
                  "text": "Tất nhiên rồi"
                }
              }
            }
          ],
          "state": null
        }
      ],
      "recall": [
        {
          "id": "who-decides",
          "question": "You make a picture with AI. Who decides?",
          "why": "You choose what to keep and what to change.",
          "translations": {
            "fr": {
              "question": "Tu crées une image avec l’IA. Qui décide ?",
              "why": "Tu choisis ce que tu gardes et ce que tu changes."
            },
            "vi": {
              "question": "Em làm tranh cùng AI. Ai quyết định?",
              "why": "Em chọn giữ gì và đổi gì."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": true,
              "text": "I do",
              "translations": {
                "fr": {
                  "text": "Moi"
                },
                "vi": {
                  "text": "Em"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "AI does",
              "translations": {
                "fr": {
                  "text": "L’IA"
                },
                "vi": {
                  "text": "AI"
                }
              }
            }
          ]
        },
        {
          "id": "say-help",
          "question": "AI helped you. What do you say?",
          "why": "Being honest about help is fair to everybody.",
          "translations": {
            "fr": {
              "question": "L’IA t’a aidé. Que dis-tu ?",
              "why": "Dire qu’on a été aidé, c’est juste pour tous."
            },
            "vi": {
              "question": "AI đã giúp em. Em nói gì?",
              "why": "Nói thật về sự trợ giúp là công bằng với mọi người."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "Nothing at all",
              "translations": {
                "fr": {
                  "text": "Rien du tout"
                },
                "vi": {
                  "text": "Không nói gì"
                }
              }
            },
            {
              "id": "b",
              "correct": true,
              "text": "“AI helped me a bit”",
              "translations": {
                "fr": {
                  "text": "« L’IA m’a un peu aidé »"
                },
                "vi": {
                  "text": "“AI giúp tớ một chút”"
                }
              }
            }
          ]
        }
      ]
    },
    "practice": {
      "question": "Who did this part: you or AI?",
      "translations": {
        "fr": {
          "question": "Qui a fait cette partie : toi ou l’IA ?"
        },
        "vi": {
          "question": "Phần này do ai làm: em hay AI?"
        }
      },
      "options": [
        {
          "id": "mine",
          "text": "My idea",
          "means": "You thought of it or decided it",
          "translations": {
            "fr": {
              "text": "Mon idée",
              "means": "Tu y as pensé ou tu l’as décidé"
            },
            "vi": {
              "text": "Ý của em",
              "means": "Em nghĩ ra hoặc quyết định"
            }
          }
        },
        {
          "id": "ai",
          "text": "AI’s part",
          "means": "The app made it",
          "translations": {
            "fr": {
              "text": "La part de l’IA",
              "means": "L’appli l’a fait"
            },
            "vi": {
              "text": "Phần của AI",
              "means": "Ứng dụng làm ra"
            }
          }
        }
      ],
      "items": [
        {
          "id": "q1",
          "answer": "mine",
          "hint": "Who thought of it?",
          "text": "You choose a story about your dog",
          "why": "Only you know your dog.",
          "translations": {
            "fr": {
              "text": "Tu choisis de parler de ton chien",
              "why": "Toi seul connais ton chien.",
              "hint": "Qui y a pensé ?"
            },
            "vi": {
              "text": "Em chọn kể về chú chó của em",
              "why": "Chỉ em mới hiểu chú chó của em.",
              "hint": "Ai nghĩ ra?"
            }
          }
        },
        {
          "id": "q2",
          "answer": "ai",
          "hint": "Who did the work?",
          "text": "The app colours the sky by itself",
          "why": "You tapped, and the app did the colouring.",
          "translations": {
            "fr": {
              "text": "L’appli colorie le ciel toute seule",
              "why": "Tu as cliqué, et l’appli a colorié.",
              "hint": "Qui a fait le travail ?"
            },
            "vi": {
              "text": "Ứng dụng tự tô màu bầu trời",
              "why": "Em bấm còn ứng dụng tô màu.",
              "hint": "Ai đã làm?"
            }
          }
        },
        {
          "id": "q3",
          "answer": "mine",
          "hint": "Who decided?",
          "text": "You change the sad ending to a happy one",
          "why": "Changing it is your choice.",
          "translations": {
            "fr": {
              "text": "Tu changes la fin triste en fin heureuse",
              "why": "La changer, c’est ton choix.",
              "hint": "Qui a décidé ?"
            },
            "vi": {
              "text": "Em đổi kết buồn thành kết vui",
              "why": "Thay đổi là lựa chọn của em.",
              "hint": "Ai quyết định?"
            }
          }
        },
        {
          "id": "q4",
          "answer": "ai",
          "hint": null,
          "text": "A computer voice reads your story",
          "why": "The words are yours, but the voice is the machine’s.",
          "translations": {
            "fr": {
              "text": "Une voix d’ordinateur lit ton histoire",
              "why": "Les mots sont à toi, mais la voix vient de la machine."
            },
            "vi": {
              "text": "Giọng máy tính đọc truyện của em",
              "why": "Lời là của em, còn giọng là của máy."
            }
          }
        },
        {
          "id": "q5",
          "answer": "mine",
          "hint": null,
          "text": "You draw a funny hat on the robot’s picture",
          "why": "The funny hat came from you!",
          "translations": {
            "fr": {
              "text": "Tu dessines un drôle de chapeau sur l’image",
              "why": "Le drôle de chapeau vient de toi !"
            },
            "vi": {
              "text": "Em vẽ thêm chiếc mũ ngộ nghĩnh lên hình",
              "why": "Chiếc mũ ngộ nghĩnh là của em!"
            }
          }
        },
        {
          "id": "q6",
          "answer": "ai",
          "hint": null,
          "text": "The program gives 5 names for a cat",
          "why": "The list is from AI. Picking one is you.",
          "translations": {
            "fr": {
              "text": "Le programme donne 5 noms de chat",
              "why": "La liste vient de l’IA. Choisir, c’est toi."
            },
            "vi": {
              "text": "Chương trình đưa ra 5 tên mèo",
              "why": "Danh sách là của AI. Chọn là em."
            }
          }
        },
        {
          "id": "q7",
          "answer": "mine",
          "hint": null,
          "text": "You sing a song you made up in the bath",
          "why": "No machine needed. It is all yours!",
          "translations": {
            "fr": {
              "text": "Tu chantes une chanson inventée dans le bain",
              "why": "Pas besoin de machine. Tout vient de toi !"
            },
            "vi": {
              "text": "Em hát bài tự nghĩ ra lúc tắm",
              "why": "Không cần máy. Tất cả là của em!"
            }
          }
        },
        {
          "id": "q8",
          "answer": "ai",
          "hint": null,
          "text": "A tool turns your photo into a cartoon",
          "why": "The tool drew the cartoon.",
          "translations": {
            "fr": {
              "text": "Un outil transforme ta photo en dessin animé",
              "why": "C’est l’outil qui a dessiné."
            },
            "vi": {
              "text": "Công cụ biến ảnh em thành hoạt hình",
              "why": "Công cụ đã vẽ hoạt hình."
            }
          }
        }
      ]
    }
  },
  {
    "slug": "my-day",
    "level": "primary",
    "unit": 7,
    "number": 8,
    "mode": "sequence",
    "minutes": 5,
    "worked_example": "Look: Hoa says “One video” before she starts 1️⃣. She watches it. Then she puts the tablet away 📴 and reads with Dad 📖. The plan made stopping easy.",
    "title": "My evening plan",
    "summary": "Put an evening in order, with time for a screen and time for sleep.",
    "goal": "Plan an evening with time for a screen, your family and sleep.",
    "task": "Put Nam’s 6 steps in order, from dinner to sleep. Press Run to see if the plan works.",
    "hook": "“Just one more video!” Then another, and another… How can Nam get to bed on time?",
    "big_idea": "Video apps pick the next video for you, so it is hard to stop. A plan helps: choose how much before you start, put the screen away, and keep time for play, family and sleep.",
    "mission": "Make a plan for tomorrow evening with your family. Draw 4 boxes: play, screen, family, sleep. Did the plan work?",
    "translations": {
      "fr": {
        "title": "Mon programme du soir",
        "summary": "Mets une soirée dans l’ordre, avec un peu d’écran et du sommeil.",
        "goal": "Prévoir une soirée avec du temps pour l’écran, la famille et le sommeil.",
        "task": "Mets les 6 étapes de Nam dans l’ordre, du dîner au coucher. Appuie sur Lancer pour voir si ça marche.",
        "hook": "« Encore une vidéo ! » Puis une autre, et une autre… Comment Nam peut-il se coucher à l’heure ?",
        "big_idea": "Les applis choisissent la vidéo suivante pour toi, alors c’est dur d’arrêter. Un plan aide : décide combien avant de commencer, range l’écran et garde du temps pour jouer, la famille et dormir.",
        "mission": "Prépare avec ta famille le programme de demain soir. Dessine 4 cases : jouer, écran, famille, dormir. Le plan a-t-il marché ?",
        "worked_example": "Regarde : Hoa dit « Une vidéo » avant de commencer 1️⃣. Elle la regarde. Puis elle range la tablette 📴 et lit avec Papa 📖. Le plan l’a aidée à s’arrêter."
      },
      "vi": {
        "title": "Kế hoạch buổi tối",
        "summary": "Xếp thứ tự buổi tối, có lúc xem màn hình và có lúc ngủ.",
        "goal": "Lên kế hoạch buổi tối có giờ xem màn hình, giờ cho gia đình và giờ ngủ.",
        "task": "Xếp 6 việc của Nam theo thứ tự, từ bữa tối đến lúc ngủ. Bấm Chạy để xem kế hoạch có ổn không.",
        "hook": "“Một video nữa thôi!” Rồi thêm một, thêm một… Làm sao Nam đi ngủ đúng giờ?",
        "big_idea": "Ứng dụng tự chọn video tiếp theo nên rất khó dừng. Có kế hoạch sẽ dễ hơn: chọn trước xem bao nhiêu, cất màn hình đi và dành giờ để chơi, cho gia đình và để ngủ.",
        "mission": "Cùng gia đình lập kế hoạch tối mai. Vẽ 4 ô: chơi, màn hình, gia đình, ngủ. Kế hoạch có hiệu quả không?",
        "worked_example": "Xem nhé: Hoa nói “Một video thôi” trước khi bắt đầu 1️⃣. Hoa xem. Rồi Hoa cất máy 📴 và đọc sách với bố 📖. Có kế hoạch nên dừng dễ hơn."
      }
    },
    "activity": {
      "mode": "sequence",
      "steps": [
        {
          "id": "sleep",
          "needs": [
            "story"
          ],
          "label": "😴 Go to sleep",
          "fail": "Nam can’t fall asleep yet. What calms him down first?",
          "translations": {
            "fr": {
              "label": "😴 Dormir",
              "fail": "Nam n’arrive pas à dormir. Qu’est-ce qui le calme d’abord ?"
            },
            "vi": {
              "label": "😴 Đi ngủ",
              "fail": "Nam chưa ngủ được. Điều gì giúp Nam dịu lại trước?"
            }
          }
        },
        {
          "id": "watch",
          "needs": [
            "agree"
          ],
          "label": "📺 Watch one video",
          "fail": "How many videos? Nobody chose yet!",
          "translations": {
            "fr": {
              "label": "📺 Regarder une vidéo",
              "fail": "Combien de vidéos ? Personne n’a décidé !"
            },
            "vi": {
              "label": "📺 Xem một video",
              "fail": "Xem mấy video? Chưa ai chọn cả!"
            }
          }
        },
        {
          "id": "dinner",
          "needs": [],
          "label": "🍲 Eat dinner with the family",
          "fail": "Dinner can’t start.",
          "translations": {
            "fr": {
              "label": "🍲 Dîner en famille",
              "fail": "Le dîner ne peut pas commencer."
            },
            "vi": {
              "label": "🍲 Ăn tối cùng gia đình",
              "fail": "Chưa ăn tối được."
            }
          }
        },
        {
          "id": "story",
          "needs": [
            "put-away"
          ],
          "label": "📖 Hear a story",
          "fail": "The tablet is still beeping. Put it away first.",
          "translations": {
            "fr": {
              "label": "📖 Écouter une histoire",
              "fail": "La tablette fait encore bip. Range-la d’abord."
            },
            "vi": {
              "label": "📖 Nghe kể chuyện",
              "fail": "Máy vẫn kêu bíp bíp. Cất nó đi trước đã."
            }
          }
        },
        {
          "id": "agree",
          "needs": [
            "dinner"
          ],
          "label": "🤝 Agree: one video",
          "fail": "Everybody is hungry. Eat first!",
          "translations": {
            "fr": {
              "label": "🤝 Se mettre d’accord : une vidéo",
              "fail": "Tout le monde a faim. Mangez d’abord !"
            },
            "vi": {
              "label": "🤝 Thống nhất: một video",
              "fail": "Ai cũng đói rồi. Ăn trước đã!"
            }
          }
        },
        {
          "id": "put-away",
          "needs": [
            "watch"
          ],
          "label": "📴 Put the tablet away",
          "fail": "Nam hasn’t watched his video yet.",
          "translations": {
            "fr": {
              "label": "📴 Ranger la tablette",
              "fail": "Nam n’a pas encore vu sa vidéo."
            },
            "vi": {
              "label": "📴 Cất máy tính bảng",
              "fail": "Nam chưa xem video mà."
            }
          }
        }
      ],
      "goal": [
        "dinner",
        "agree",
        "watch",
        "put-away",
        "story",
        "sleep"
      ],
      "unfinished": "Something is missing from Nam’s evening.",
      "success": "Nam had dinner, a video, a story and a good sleep!",
      "translations": {
        "fr": {
          "unfinished": "Il manque quelque chose à la soirée de Nam.",
          "success": "Nam a eu un dîner, une vidéo, une histoire et une bonne nuit !"
        },
        "vi": {
          "unfinished": "Buổi tối của Nam còn thiếu gì đó.",
          "success": "Nam đã ăn tối, xem video, nghe truyện và ngủ ngon!"
        }
      }
    },
    "learning": {
      "prediction": null,
      "what_ifs": [
        {
          "id": "no-plan",
          "label": "What if Nam watches with no plan?",
          "question": "What happens in our evening?",
          "why": "With no number chosen, the videos have no end. The plan stops there.",
          "translations": {
            "fr": {
              "label": "Et si Nam regarde sans plan ?",
              "question": "Que se passe-t-il ce soir-là ?",
              "why": "Sans nombre choisi, les vidéos n’ont pas de fin. Le plan s’arrête là."
            },
            "vi": {
              "label": "Nếu Nam xem mà không có kế hoạch thì sao?",
              "question": "Buổi tối sẽ ra sao?",
              "why": "Không chọn trước số video thì xem mãi không hết. Kế hoạch dừng ở đó."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": true,
              "text": "It gets stuck at the video",
              "translations": {
                "fr": {
                  "text": "Ça bloque à la vidéo"
                },
                "vi": {
                  "text": "Kẹt ở bước xem video"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "Nam sleeps early",
              "translations": {
                "fr": {
                  "text": "Nam dort tôt"
                },
                "vi": {
                  "text": "Nam ngủ sớm"
                }
              }
            }
          ],
          "state": {
            "mode": "sequence",
            "program": [
              "dinner",
              "watch"
            ],
            "runs": [
              [
                "dinner",
                "watch"
              ]
            ]
          }
        },
        {
          "id": "autoplay-off",
          "label": "What if the next video doesn’t start by itself?",
          "question": "Is it easier to stop?",
          "why": "A little pause gives you time to choose.",
          "translations": {
            "fr": {
              "label": "Et si la vidéo suivante ne démarre pas toute seule ?",
              "question": "Est-ce plus facile d’arrêter ?",
              "why": "Une petite pause te laisse le temps de choisir."
            },
            "vi": {
              "label": "Nếu video sau không tự chạy thì sao?",
              "question": "Có dễ dừng hơn không?",
              "why": "Một khoảng nghỉ nhỏ cho em thời gian để chọn."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "No, harder",
              "translations": {
                "fr": {
                  "text": "Non, plus dur"
                },
                "vi": {
                  "text": "Không, khó hơn"
                }
              }
            },
            {
              "id": "b",
              "correct": true,
              "text": "Yes, easier",
              "translations": {
                "fr": {
                  "text": "Oui, plus facile"
                },
                "vi": {
                  "text": "Có, dễ hơn"
                }
              }
            }
          ],
          "state": null
        }
      ],
      "recall": [
        {
          "id": "before-watch",
          "question": "What do you do before you watch?",
          "why": "Choosing first makes it easier to stop.",
          "translations": {
            "fr": {
              "question": "Que fais-tu avant de regarder ?",
              "why": "Choisir avant aide à s’arrêter."
            },
            "vi": {
              "question": "Em làm gì trước khi xem?",
              "why": "Chọn trước thì dễ dừng hơn."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": true,
              "text": "Choose how many",
              "translations": {
                "fr": {
                  "text": "Je choisis combien"
                },
                "vi": {
                  "text": "Chọn xem mấy video"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "Hide the clock",
              "translations": {
                "fr": {
                  "text": "Je cache l’horloge"
                },
                "vi": {
                  "text": "Giấu đồng hồ đi"
                }
              }
            }
          ]
        },
        {
          "id": "who-picks",
          "question": "Who picks the next video in the app?",
          "why": "A program picks it, so that you keep watching.",
          "translations": {
            "fr": {
              "question": "Qui choisit la vidéo suivante dans l’appli ?",
              "why": "Un programme la choisit pour que tu continues."
            },
            "vi": {
              "question": "Ai chọn video tiếp theo trong ứng dụng?",
              "why": "Chương trình chọn để em xem tiếp."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "Your best friend",
              "translations": {
                "fr": {
                  "text": "Ton meilleur ami"
                },
                "vi": {
                  "text": "Bạn thân của em"
                }
              }
            },
            {
              "id": "b",
              "correct": true,
              "text": "A program",
              "translations": {
                "fr": {
                  "text": "Un programme"
                },
                "vi": {
                  "text": "Một chương trình"
                }
              }
            }
          ]
        }
      ]
    },
    "practice": {
      "question": "Is this a good balance, or too much screen?",
      "translations": {
        "fr": {
          "question": "Est-ce un bon équilibre, ou trop d’écran ?"
        },
        "vi": {
          "question": "Như vậy là cân bằng, hay quá nhiều màn hình?"
        }
      },
      "options": [
        {
          "id": "balance",
          "text": "Good balance",
          "means": "There is still time for sleep, play and people",
          "translations": {
            "fr": {
              "text": "Bon équilibre",
              "means": "Il reste du temps pour dormir, jouer et voir les autres"
            },
            "vi": {
              "text": "Cân bằng tốt",
              "means": "Vẫn còn giờ ngủ, chơi và ở bên mọi người"
            }
          }
        },
        {
          "id": "toomuch",
          "text": "Too much screen",
          "means": "The screen takes the place of sleep, health or people",
          "translations": {
            "fr": {
              "text": "Trop d’écran",
              "means": "L’écran remplace le sommeil, la santé ou les autres"
            },
            "vi": {
              "text": "Quá nhiều màn hình",
              "means": "Màn hình lấn mất giấc ngủ, sức khỏe hoặc bạn bè, gia đình"
            }
          }
        }
      ],
      "items": [
        {
          "id": "q1",
          "answer": "balance",
          "hint": "Is there something without a screen?",
          "text": "One game, then football outside",
          "why": "Your body gets to move too.",
          "translations": {
            "fr": {
              "text": "Un jeu, puis du foot dehors",
              "why": "Ton corps bouge aussi.",
              "hint": "Y a-t-il quelque chose sans écran ?"
            },
            "vi": {
              "text": "Chơi một ván rồi ra ngoài đá bóng",
              "why": "Cơ thể em cũng được vận động.",
              "hint": "Có hoạt động nào không dùng màn hình không?"
            }
          }
        },
        {
          "id": "q2",
          "answer": "toomuch",
          "hint": "What happened to sleep?",
          "text": "Watching in bed until very late",
          "why": "Your brain needs sleep to learn.",
          "translations": {
            "fr": {
              "text": "Regarder au lit jusqu’à très tard",
              "why": "Ton cerveau a besoin de dormir pour apprendre.",
              "hint": "Et le sommeil ?"
            },
            "vi": {
              "text": "Nằm xem trên giường đến khuya",
              "why": "Não cần ngủ để học.",
              "hint": "Còn giấc ngủ thì sao?"
            }
          }
        },
        {
          "id": "q3",
          "answer": "toomuch",
          "hint": "Who is at the table with you?",
          "text": "Eating lunch with eyes on the phone, every day",
          "why": "You miss talking with your family.",
          "translations": {
            "fr": {
              "text": "Manger les yeux sur le téléphone, tous les jours",
              "why": "Tu rates les discussions en famille.",
              "hint": "Qui est à table avec toi ?"
            },
            "vi": {
              "text": "Ngày nào cũng vừa ăn trưa vừa dán mắt vào điện thoại",
              "why": "Em bỏ lỡ lúc trò chuyện với gia đình.",
              "hint": "Ai đang ngồi ăn với em?"
            }
          }
        },
        {
          "id": "q4",
          "answer": "balance",
          "hint": null,
          "text": "Setting a timer and stopping when it rings",
          "why": "The timer helps you keep your plan.",
          "translations": {
            "fr": {
              "text": "Mettre un minuteur et s’arrêter quand il sonne",
              "why": "Le minuteur t’aide à tenir ton plan."
            },
            "vi": {
              "text": "Hẹn giờ và dừng khi chuông reo",
              "why": "Hẹn giờ giúp em giữ đúng kế hoạch."
            }
          }
        },
        {
          "id": "q5",
          "answer": "balance",
          "hint": null,
          "text": "Calling Grandma, then drawing her a card",
          "why": "The screen helped you be close to somebody.",
          "translations": {
            "fr": {
              "text": "Appeler Mamie, puis lui dessiner une carte",
              "why": "L’écran t’a rapproché de quelqu’un."
            },
            "vi": {
              "text": "Gọi cho bà rồi vẽ thiệp tặng bà",
              "why": "Màn hình giúp em gần gũi người thân."
            }
          }
        },
        {
          "id": "q6",
          "answer": "toomuch",
          "hint": null,
          "text": "Saying no to a friend at the door to keep playing",
          "why": "The game can wait. Friends are fun too!",
          "translations": {
            "fr": {
              "text": "Dire non à un ami à la porte pour continuer le jeu",
              "why": "Le jeu peut attendre. Les amis aussi, c’est amusant !"
            },
            "vi": {
              "text": "Bạn đến rủ chơi mà từ chối để chơi máy tiếp",
              "why": "Trò chơi có thể đợi. Chơi với bạn cũng vui mà!"
            }
          }
        },
        {
          "id": "q7",
          "answer": "balance",
          "hint": null,
          "text": "A screen-free hour before bed",
          "why": "It helps you feel calm and sleepy.",
          "translations": {
            "fr": {
              "text": "Une heure sans écran avant de dormir",
              "why": "Ça aide à se calmer et à s’endormir."
            },
            "vi": {
              "text": "Một giờ không màn hình trước khi ngủ",
              "why": "Nó giúp em dịu lại và buồn ngủ."
            }
          }
        },
        {
          "id": "q8",
          "answer": "toomuch",
          "hint": null,
          "text": "Sore eyes, but one more video",
          "why": "Sore eyes are telling you to rest.",
          "translations": {
            "fr": {
              "text": "Mal aux yeux, mais encore une vidéo",
              "why": "Tes yeux te disent de te reposer."
            },
            "vi": {
              "text": "Mỏi mắt rồi mà vẫn xem thêm",
              "why": "Mắt mỏi là đang nhắc em nghỉ ngơi."
            }
          }
        }
      ]
    }
  },
  {
    "slug": "invent-a-kind-ai",
    "level": "primary",
    "unit": 8,
    "number": 9,
    "mode": "sort",
    "minutes": 6,
    "worked_example": "Look: a robot that reads signs aloud for a person who can’t see helps somebody 💚. A robot that laughs at people’s mistakes hurts somebody ❌. Ask: who feels better?",
    "title": "Invent a kind AI",
    "summary": "Choose what your own helper robot should do, and never do.",
    "goal": "Decide what a good AI helper should do, and what it must never do.",
    "task": "You are inventing a robot for your school. Should it do this, or never? Sort all 6 cards.",
    "hook": "You can invent a robot for your school. What should it never, ever do?",
    "big_idea": "People decide what AI is for. A kind AI helps, tells the truth, keeps secrets safe and lets people choose. You can be one of the people who make it.",
    "mission": "Draw your kind AI. Give it a name, one job and one rule it must never break. Show it to somebody and ask what they would add.",
    "translations": {
      "fr": {
        "title": "Invente une IA gentille",
        "summary": "Choisis ce que ton robot doit faire, et ne jamais faire.",
        "goal": "Décider ce qu’une bonne IA doit faire et ce qu’elle ne doit jamais faire.",
        "task": "Tu inventes un robot pour ton école. Doit-il faire ça, ou jamais ? Trie les 6 cartes.",
        "hook": "Tu peux inventer un robot pour ton école. Que ne doit-il jamais faire ?",
        "big_idea": "Ce sont les gens qui décident à quoi sert l’IA. Une IA gentille aide, dit la vérité, protège les secrets et laisse choisir. Tu peux devenir une des personnes qui la créent.",
        "mission": "Dessine ton IA gentille. Donne-lui un nom, un travail et une règle à ne jamais casser. Montre-la et demande ce qu’on pourrait ajouter.",
        "worked_example": "Regarde : un robot qui lit les panneaux à une personne aveugle aide quelqu’un 💚. Un robot qui se moque des erreurs fait du mal ❌. Demande-toi : qui se sent mieux ?"
      },
      "vi": {
        "title": "Sáng chế AI tốt bụng",
        "summary": "Chọn điều rô-bốt của em nên làm và không bao giờ làm.",
        "goal": "Quyết định AI tốt nên làm gì và không bao giờ được làm gì.",
        "task": "Em đang sáng chế rô-bốt cho trường mình. Nó nên làm việc này, hay không bao giờ? Xếp cả 6 thẻ.",
        "hook": "Em được sáng chế rô-bốt cho trường. Điều gì nó không bao giờ được làm?",
        "big_idea": "Con người quyết định AI dùng để làm gì. AI tốt bụng biết giúp đỡ, nói thật, giữ bí mật an toàn và để con người lựa chọn. Em cũng có thể là người làm ra nó.",
        "mission": "Vẽ AI tốt bụng của em. Đặt tên, cho nó một công việc và một quy tắc không bao giờ được phá. Đưa cho ai đó xem và hỏi họ muốn thêm gì.",
        "worked_example": "Xem nhé: rô-bốt đọc biển báo cho người không nhìn thấy là giúp người 💚. Rô-bốt cười nhạo lỗi của người khác là làm người ta buồn ❌. Hãy hỏi: ai thấy vui hơn?"
      }
    },
    "activity": {
      "mode": "sort",
      "bins": [
        {
          "id": "kind",
          "label": "💚 My AI does this",
          "means": "It helps people",
          "translations": {
            "fr": {
              "label": "💚 Mon IA fait ça",
              "means": "Ça aide les gens"
            },
            "vi": {
              "label": "💚 AI của em làm",
              "means": "Giúp ích cho mọi người"
            }
          }
        },
        {
          "id": "never",
          "label": "❌ Never",
          "means": "It hurts people or decides for them",
          "translations": {
            "fr": {
              "label": "❌ Jamais",
              "means": "Ça blesse les gens ou décide à leur place"
            },
            "vi": {
              "label": "❌ Không bao giờ",
              "means": "Làm hại hoặc quyết định thay người khác"
            }
          }
        }
      ],
      "cards": [
        {
          "id": "says-unsure",
          "emoji": "🤔",
          "bin": "kind",
          "label": "Says “I’m not sure, please check”",
          "why": "Telling the truth about mistakes helps people.",
          "translations": {
            "fr": {
              "label": "Dit « Je ne suis pas sûre, vérifie »",
              "why": "Dire qu’on peut se tromper aide les gens."
            },
            "vi": {
              "label": "Nói “Tớ không chắc, hãy kiểm tra nhé”",
              "why": "Nói thật rằng mình có thể sai sẽ giúp mọi người."
            }
          }
        },
        {
          "id": "finds-rubbish",
          "emoji": "♻️",
          "bin": "kind",
          "label": "Helps sort rubbish for recycling",
          "why": "That is good for the whole planet.",
          "translations": {
            "fr": {
              "label": "Aide à trier les déchets",
              "why": "C’est bon pour toute la planète."
            },
            "vi": {
              "label": "Giúp phân loại rác để tái chế",
              "why": "Điều đó tốt cho cả hành tinh."
            }
          }
        },
        {
          "id": "read-aloud",
          "emoji": "👓",
          "bin": "kind",
          "label": "Reads books aloud to a child who can’t see well",
          "why": "It helps somebody enjoy a story.",
          "translations": {
            "fr": {
              "label": "Lit des livres à un enfant qui voit mal",
              "why": "Elle aide quelqu’un à profiter d’une histoire."
            },
            "vi": {
              "label": "Đọc sách cho bạn nhìn kém",
              "why": "Nó giúp bạn được thưởng thức câu chuyện."
            }
          }
        },
        {
          "id": "tell-secrets",
          "emoji": "🤐",
          "bin": "never",
          "label": "Tells everybody your secrets",
          "why": "Your secrets are yours. A kind AI keeps them safe.",
          "translations": {
            "fr": {
              "label": "Raconte tes secrets à tout le monde",
              "why": "Tes secrets sont à toi. Une IA gentille les protège."
            },
            "vi": {
              "label": "Kể bí mật của em cho mọi người",
              "why": "Bí mật là của em. AI tốt bụng giữ chúng an toàn."
            }
          }
        },
        {
          "id": "does-homework",
          "emoji": "📝",
          "bin": "never",
          "label": "Does all your homework in secret",
          "why": "Then you don’t get to learn.",
          "translations": {
            "fr": {
              "label": "Fait tous tes devoirs en secret",
              "why": "Alors tu n’apprends pas."
            },
            "vi": {
              "label": "Lén làm hết bài tập cho em",
              "why": "Thế thì em không được học."
            }
          }
        },
        {
          "id": "picks-friends",
          "emoji": "🙅",
          "bin": "never",
          "label": "Decides who you can be friends with",
          "why": "People choose their own friends.",
          "translations": {
            "fr": {
              "label": "Décide avec qui tu es ami",
              "why": "Chacun choisit ses amis."
            },
            "vi": {
              "label": "Quyết định em được chơi với ai",
              "why": "Mỗi người tự chọn bạn của mình."
            }
          }
        }
      ]
    },
    "learning": {
      "prediction": null,
      "what_ifs": [
        {
          "id": "only-me",
          "label": "What if your AI works only for you?",
          "question": "Who should you ask about it?",
          "why": "Different people need different help. Ask them!",
          "translations": {
            "fr": {
              "label": "Et si ton IA ne marche que pour toi ?",
              "question": "À qui demander son avis ?",
              "why": "Chacun a besoin d’une aide différente. Demande-leur !"
            },
            "vi": {
              "label": "Nếu AI của em chỉ giúp mình em thì sao?",
              "question": "Em nên hỏi ý kiến ai?",
              "why": "Mỗi người cần giúp một kiểu. Hãy hỏi họ!"
            }
          },
          "options": [
            {
              "id": "a",
              "correct": true,
              "text": "Lots of different people",
              "translations": {
                "fr": {
                  "text": "Plein de gens différents"
                },
                "vi": {
                  "text": "Nhiều người khác nhau"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "Nobody",
              "translations": {
                "fr": {
                  "text": "Personne"
                },
                "vi": {
                  "text": "Không ai cả"
                }
              }
            }
          ],
          "state": null
        },
        {
          "id": "ai-breaks",
          "label": "What if your AI makes a mistake?",
          "question": "Who should fix it?",
          "why": "People made it, so people take care of it.",
          "translations": {
            "fr": {
              "label": "Et si ton IA se trompe ?",
              "question": "Qui doit la corriger ?",
              "why": "Des gens l’ont créée, des gens s’en occupent."
            },
            "vi": {
              "label": "Nếu AI của em mắc lỗi thì sao?",
              "question": "Ai nên sửa nó?",
              "why": "Con người làm ra nó nên con người chăm sóc nó."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "Nobody, it is fine",
              "translations": {
                "fr": {
                  "text": "Personne, c’est bon"
                },
                "vi": {
                  "text": "Không ai, kệ nó"
                }
              }
            },
            {
              "id": "b",
              "correct": true,
              "text": "The people who made it",
              "translations": {
                "fr": {
                  "text": "Les gens qui l’ont créée"
                },
                "vi": {
                  "text": "Những người làm ra nó"
                }
              }
            }
          ],
          "state": null
        }
      ],
      "recall": [
        {
          "id": "kind-does",
          "question": "What does a kind AI do?",
          "why": "Helping and being honest come first.",
          "translations": {
            "fr": {
              "question": "Que fait une IA gentille ?",
              "why": "Aider et être honnête, d’abord."
            },
            "vi": {
              "question": "AI tốt bụng làm gì?",
              "why": "Giúp đỡ và thật thà là trên hết."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": true,
              "text": "Helps and tells the truth",
              "translations": {
                "fr": {
                  "text": "Elle aide et dit la vérité"
                },
                "vi": {
                  "text": "Giúp đỡ và nói thật"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "Tricks people",
              "translations": {
                "fr": {
                  "text": "Elle trompe les gens"
                },
                "vi": {
                  "text": "Lừa mọi người"
                }
              }
            }
          ]
        },
        {
          "id": "who-makes",
          "question": "Who decides what AI is for?",
          "why": "People do, and one day that may be you.",
          "translations": {
            "fr": {
              "question": "Qui décide à quoi sert l’IA ?",
              "why": "Les gens, et un jour peut-être toi."
            },
            "vi": {
              "question": "Ai quyết định AI dùng để làm gì?",
              "why": "Con người, và một ngày nào đó có thể là em."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "The AI itself",
              "translations": {
                "fr": {
                  "text": "L’IA elle-même"
                },
                "vi": {
                  "text": "Chính AI"
                }
              }
            },
            {
              "id": "b",
              "correct": true,
              "text": "People",
              "translations": {
                "fr": {
                  "text": "Les gens"
                },
                "vi": {
                  "text": "Con người"
                }
              }
            }
          ]
        }
      ]
    },
    "practice": {
      "question": "Is this kind, or should an AI never do it?",
      "translations": {
        "fr": {
          "question": "Est-ce gentil, ou une IA ne doit-elle jamais le faire ?"
        },
        "vi": {
          "question": "Việc này tốt bụng, hay AI không bao giờ được làm?"
        }
      },
      "options": [
        {
          "id": "kind",
          "text": "💚 Kind",
          "means": "It helps and lets you choose",
          "translations": {
            "fr": {
              "text": "💚 Gentille",
              "means": "Ça aide et te laisse choisir"
            },
            "vi": {
              "text": "💚 Tốt bụng",
              "means": "Giúp đỡ và để em lựa chọn"
            }
          }
        },
        {
          "id": "never",
          "text": "❌ Never",
          "means": "It hurts, tricks or controls people",
          "translations": {
            "fr": {
              "text": "❌ Jamais",
              "means": "Ça blesse, trompe ou contrôle les gens"
            },
            "vi": {
              "text": "❌ Không bao giờ",
              "means": "Làm tổn thương, lừa hoặc điều khiển người khác"
            }
          }
        }
      ],
      "items": [
        {
          "id": "q1",
          "answer": "kind",
          "hint": "Does it let you choose?",
          "text": "A helper that asks “May I?” before taking a photo",
          "why": "Asking first is kind.",
          "translations": {
            "fr": {
              "text": "Une aide qui demande « Je peux ? » avant une photo",
              "why": "Demander d’abord, c’est gentil.",
              "hint": "Te laisse-t-elle choisir ?"
            },
            "vi": {
              "text": "Trợ lý hỏi “Được không?” trước khi chụp ảnh",
              "why": "Hỏi trước là tốt bụng.",
              "hint": "Nó có để em chọn không?"
            }
          }
        },
        {
          "id": "q2",
          "answer": "never",
          "hint": "How would you feel?",
          "text": "A robot that laughs when you fall",
          "why": "Kind helpers don’t make people feel bad.",
          "translations": {
            "fr": {
              "text": "Un robot qui rit quand tu tombes",
              "why": "Une aide gentille ne fait pas de peine.",
              "hint": "Que ressentirais-tu ?"
            },
            "vi": {
              "text": "Rô-bốt cười khi em ngã",
              "why": "Trợ lý tốt không làm người khác buồn.",
              "hint": "Em sẽ thấy thế nào?"
            }
          }
        },
        {
          "id": "q3",
          "answer": "kind",
          "hint": "Who feels better?",
          "text": "An app that helps a deaf friend read what people say",
          "why": "Now your friend can join in.",
          "translations": {
            "fr": {
              "text": "Une appli qui aide un ami sourd à lire ce qu’on dit",
              "why": "Ton ami peut participer.",
              "hint": "Qui se sent mieux ?"
            },
            "vi": {
              "text": "Ứng dụng giúp bạn khiếm thính đọc lời người khác nói",
              "why": "Giờ bạn có thể tham gia cùng.",
              "hint": "Ai thấy vui hơn?"
            }
          }
        },
        {
          "id": "q4",
          "answer": "never",
          "hint": null,
          "text": "A toy that says “Don’t tell your parents”",
          "why": "Always tell a grown-up if this happens.",
          "translations": {
            "fr": {
              "text": "Un jouet qui dit « Ne le dis pas à tes parents »",
              "why": "Si ça arrive, dis-le toujours à un adulte."
            },
            "vi": {
              "text": "Đồ chơi bảo “Đừng nói với bố mẹ”",
              "why": "Nếu gặp chuyện này, luôn kể với người lớn."
            }
          }
        },
        {
          "id": "q5",
          "answer": "kind",
          "hint": null,
          "text": "A robot that waters the school garden",
          "why": "Plants grow and everybody enjoys them.",
          "translations": {
            "fr": {
              "text": "Un robot qui arrose le jardin de l’école",
              "why": "Les plantes poussent et tout le monde en profite."
            },
            "vi": {
              "text": "Rô-bốt tưới vườn trường",
              "why": "Cây lớn lên và ai cũng vui."
            }
          }
        },
        {
          "id": "q6",
          "answer": "never",
          "hint": null,
          "text": "A game that won’t let you stop",
          "why": "You should always be able to stop.",
          "translations": {
            "fr": {
              "text": "Un jeu qui t’empêche d’arrêter",
              "why": "Tu dois toujours pouvoir arrêter."
            },
            "vi": {
              "text": "Trò chơi không cho em dừng",
              "why": "Em luôn phải được quyền dừng lại."
            }
          }
        },
        {
          "id": "q7",
          "answer": "kind",
          "hint": null,
          "text": "A helper that gives a hint, not the answer",
          "why": "It helps you learn by yourself.",
          "translations": {
            "fr": {
              "text": "Une aide qui donne un indice, pas la réponse",
              "why": "Elle t’aide à apprendre par toi-même."
            },
            "vi": {
              "text": "Trợ lý cho gợi ý, không cho đáp án",
              "why": "Nó giúp em tự học."
            }
          }
        },
        {
          "id": "q8",
          "answer": "never",
          "hint": null,
          "text": "An app that copies your voice without asking",
          "why": "Your voice belongs to you.",
          "translations": {
            "fr": {
              "text": "Une appli qui copie ta voix sans demander",
              "why": "Ta voix est à toi."
            },
            "vi": {
              "text": "Ứng dụng bắt chước giọng em mà không hỏi",
              "why": "Giọng nói là của em."
            }
          }
        }
      ]
    }
  }
]$json$::jsonb) as x
on conflict (slug) do update
  set level = excluded.level,
      unit = excluded.unit,
      number = excluded.number,
      title = excluded.title,
      summary = excluded.summary,
      goal = excluded.goal,
      task = excluded.task,
      hook = excluded.hook,
      big_idea = excluded.big_idea,
      worked_example = excluded.worked_example,
      mission = excluded.mission,
      mode = excluded.mode,
      minutes = excluded.minutes,
      activity = excluded.activity,
      learning = excluded.learning,
      practice = excluded.practice,
      translations = excluded.translations,
      status = excluded.status;
