-- AI Basics, Secondary (11-14): 9 lessons (docs/specs/ai-basics.md), each with its activity, learning loop and practice, in
-- English with FR and VI translations. Our own text; the units follow the chapters of "My child, the AI and I"
-- (ai4family.eu, CC BY-SA 4.0). Safe to run twice: every lesson is upserted by slug.

insert into ai_lesson (slug, level, unit, number, title, summary, goal, task, hook, big_idea, worked_example, mission, mode, minutes, activity, learning, practice, translations, status)
select x->>'slug', x->>'level', (x->>'unit')::smallint, (x->>'number')::smallint, x->>'title', x->>'summary', x->>'goal', x->>'task', x->>'hook',
       x->>'big_idea', x->>'worked_example', x->>'mission', x->>'mode', (x->>'minutes')::smallint, x->'activity',
       x->'learning', x->'practice', x->'translations', 'published'
  from jsonb_array_elements($json$[
  {
    "slug": "what-can-ai-do",
    "level": "secondary",
    "unit": 1,
    "number": 1,
    "mode": "sort",
    "minutes": 8,
    "worked_example": null,
    "title": "Can, can’t, partly",
    "summary": "Sort what AI really can do from what only looks like it.",
    "goal": "Know what AI does well, what it can’t do, and when a person must check.",
    "task": "Read each job. Can AI do it alone, only partly, or not at all? Sort all 8 cards.",
    "hook": "An AI can write a love poem in two seconds. Has it ever been in love?",
    "big_idea": "AI is strong at finding patterns: in pictures, sound and text. It has no feelings, no experience and no opinions of its own. Many jobs sit in the middle: AI can help, but it makes mistakes, so a person has to check.",
    "mission": "Be an AI detective: find 5 things at home or on a phone that may use AI. For each one, write what it does and what it learns about you.",
    "translations": {
      "fr": {
        "title": "Peut, ne peut pas, en partie",
        "summary": "Trie ce que l’IA sait vraiment faire et ce qui n’est qu’une apparence.",
        "goal": "Savoir ce que l’IA fait bien, ce qu’elle ne peut pas faire et quand une personne doit vérifier.",
        "task": "Lis chaque tâche. L’IA peut-elle la faire seule, en partie ou pas du tout ? Trie les 8 cartes.",
        "hook": "Une IA écrit un poème d’amour en deux secondes. A-t-elle déjà été amoureuse ?",
        "big_idea": "L’IA est forte pour repérer des régularités dans les images, les sons et les textes. Elle n’a ni émotions, ni vécu, ni opinions à elle. Beaucoup de tâches sont entre les deux : l’IA peut aider, mais elle se trompe, et une personne doit vérifier.",
        "mission": "Joue les détectives : trouve 5 objets ou applis qui utilisent peut-être l’IA. Note ce que chacun fait et ce qu’il apprend sur toi."
      },
      "vi": {
        "title": "Làm được, không làm được, làm được một phần",
        "summary": "Phân loại điều AI thật sự làm được và điều chỉ trông có vẻ vậy.",
        "goal": "Biết AI làm tốt việc gì, không làm được việc gì, và khi nào con người phải kiểm tra.",
        "task": "Đọc từng việc. AI tự làm được, chỉ làm được một phần, hay không làm được? Xếp cả 8 thẻ.",
        "hook": "AI viết thơ tình trong hai giây. Nó đã từng yêu ai chưa?",
        "big_idea": "AI giỏi tìm quy luật trong hình ảnh, âm thanh và văn bản. Nó không có cảm xúc, trải nghiệm hay ý kiến riêng. Nhiều việc nằm ở giữa: AI giúp được nhưng có lúc sai, nên con người phải kiểm tra.",
        "mission": "Làm thám tử AI: tìm 5 đồ vật hoặc ứng dụng có thể dùng AI. Ghi lại mỗi thứ làm gì và biết được gì về em."
      }
    },
    "activity": {
      "mode": "sort",
      "bins": [
        {
          "id": "can",
          "label": "AI can do this",
          "means": "It follows a pattern, and a slip does little harm",
          "translations": {
            "fr": {
              "label": "L’IA sait le faire",
              "means": "Ça suit un modèle et une erreur est peu grave"
            },
            "vi": {
              "label": "AI làm được",
              "means": "Việc theo quy luật, sai một chút cũng không sao"
            }
          }
        },
        {
          "id": "cannot",
          "label": "AI can’t do this",
          "means": "It needs feelings, or reading minds",
          "translations": {
            "fr": {
              "label": "L’IA ne sait pas le faire",
              "means": "Il faut des émotions, ou lire dans les pensées"
            },
            "vi": {
              "label": "AI không làm được",
              "means": "Cần cảm xúc, hoặc phải đọc được suy nghĩ"
            }
          }
        },
        {
          "id": "partly",
          "label": "Partly: a person must check",
          "means": "AI can try, but it often misses the real meaning",
          "translations": {
            "fr": {
              "label": "En partie : il faut vérifier",
              "means": "L’IA peut essayer, mais le vrai sens lui échappe souvent"
            },
            "vi": {
              "label": "Một phần: cần người kiểm tra",
              "means": "AI thử được nhưng hay bỏ lỡ ý nghĩa thật"
            }
          }
        }
      ],
      "cards": [
        {
          "id": "new-animal",
          "emoji": "🦄",
          "bin": "can",
          "label": "Draw an animal that doesn’t exist",
          "why": "It mixes patterns from many pictures into a new one.",
          "translations": {
            "fr": {
              "label": "Dessiner un animal qui n’existe pas",
              "why": "Elle mélange des régularités de nombreuses images pour en faire une nouvelle."
            },
            "vi": {
              "label": "Vẽ con vật không có thật",
              "why": "Nó trộn quy luật từ nhiều bức hình thành hình mới."
            }
          }
        },
        {
          "id": "speech-text",
          "emoji": "🎙️",
          "bin": "can",
          "label": "Turn speech into written words",
          "why": "It learned from many hours of recorded speech. It still slips sometimes.",
          "translations": {
            "fr": {
              "label": "Transformer la parole en texte",
              "why": "Elle a appris avec de longues heures d’enregistrements. Il lui arrive encore de se tromper."
            },
            "vi": {
              "label": "Chuyển lời nói thành chữ",
              "why": "Nó học từ rất nhiều giờ thu âm. Đôi khi vẫn nhầm."
            }
          }
        },
        {
          "id": "fake-news",
          "emoji": "📰",
          "bin": "partly",
          "label": "Spot false news",
          "why": "It can flag suspicious posts, but it misses some and blames true ones.",
          "translations": {
            "fr": {
              "label": "Repérer une fausse information",
              "why": "Elle signale des messages suspects, mais en rate et en accuse de vrais."
            },
            "vi": {
              "label": "Phát hiện tin giả",
              "why": "Nó đánh dấu được bài đáng ngờ nhưng bỏ sót và cũng bắt nhầm."
            }
          }
        },
        {
          "id": "dream",
          "emoji": "💤",
          "bin": "cannot",
          "label": "Have a dream at night",
          "why": "A program doesn’t sleep and has no inner life to dream about.",
          "translations": {
            "fr": {
              "label": "Faire un rêve la nuit",
              "why": "Un programme ne dort pas et n’a pas de vie intérieure."
            },
            "vi": {
              "label": "Nằm mơ vào ban đêm",
              "why": "Chương trình không ngủ và không có đời sống nội tâm để mơ."
            }
          }
        },
        {
          "id": "read-mind",
          "emoji": "🧠",
          "bin": "cannot",
          "label": "Know what you are thinking right now",
          "why": "It can guess from what you typed or clicked, but it can’t see your thoughts.",
          "translations": {
            "fr": {
              "label": "Savoir à quoi tu penses en ce moment",
              "why": "Elle devine à partir de ce que tu écris ou cliques, mais ne voit pas tes pensées."
            },
            "vi": {
              "label": "Biết em đang nghĩ gì ngay lúc này",
              "why": "Nó đoán từ điều em gõ hay bấm, chứ không thấy được suy nghĩ."
            }
          }
        },
        {
          "id": "translate-poem",
          "emoji": "🌍",
          "bin": "partly",
          "label": "Translate a poem",
          "why": "It gets the words, but rhythm and double meanings often get lost.",
          "translations": {
            "fr": {
              "label": "Traduire un poème",
              "why": "Elle traduit les mots, mais le rythme et les doubles sens se perdent souvent."
            },
            "vi": {
              "label": "Dịch một bài thơ",
              "why": "Nó dịch được chữ nhưng nhịp điệu và nghĩa kép hay bị mất."
            }
          }
        },
        {
          "id": "care",
          "emoji": "❤️",
          "bin": "cannot",
          "label": "Really care how you feel",
          "why": "It can write kind words, but there is no feeling behind them.",
          "translations": {
            "fr": {
              "label": "Se soucier vraiment de toi",
              "why": "Elle peut écrire des mots gentils, mais sans rien ressentir."
            },
            "vi": {
              "label": "Thật lòng quan tâm em thế nào",
              "why": "Nó viết được lời tử tế nhưng không có cảm xúc nào đằng sau."
            }
          }
        },
        {
          "id": "mood-text",
          "emoji": "😊",
          "bin": "partly",
          "label": "Tell if a message is happy or angry",
          "why": "It reads the words but often misses jokes and sarcasm.",
          "translations": {
            "fr": {
              "label": "Dire si un message est joyeux ou fâché",
              "why": "Elle lit les mots, mais rate souvent l’humour et l’ironie."
            },
            "vi": {
              "label": "Đoán tin nhắn vui hay giận",
              "why": "Nó đọc được chữ nhưng hay bỏ lỡ câu đùa và lời mỉa mai."
            }
          }
        }
      ]
    },
    "learning": {
      "prediction": {
        "id": "guess",
        "question": "Which one is hardest for AI?",
        "why": "Writing and recognising follow patterns, so AI can learn them. Having feelings isn’t a pattern in data.",
        "translations": {
          "fr": {
            "question": "Qu’est-ce qui est le plus dur pour l’IA ?",
            "why": "Écrire et reconnaître suivent des régularités que l’IA peut apprendre. Ressentir n’est pas une régularité dans des données."
          },
          "vi": {
            "question": "Việc nào khó nhất với AI?",
            "why": "Viết và nhận dạng đều theo quy luật nên AI học được. Có cảm xúc thì không phải quy luật trong dữ liệu."
          }
        },
        "options": [
          {
            "id": "a",
            "correct": true,
            "text": "Feeling sorry for a friend",
            "translations": {
              "fr": {
                "text": "Avoir de la peine pour un ami"
              },
              "vi": {
                "text": "Thấy thương một người bạn"
              }
            }
          },
          {
            "id": "b",
            "correct": false,
            "text": "Finding faces in a photo",
            "translations": {
              "fr": {
                "text": "Trouver des visages sur une photo"
              },
              "vi": {
                "text": "Tìm khuôn mặt trong ảnh"
              }
            }
          },
          {
            "id": "c",
            "correct": false,
            "text": "Writing a story",
            "translations": {
              "fr": {
                "text": "Écrire une histoire"
              },
              "vi": {
                "text": "Viết một câu chuyện"
              }
            }
          }
        ]
      },
      "what_ifs": [
        {
          "id": "trained-longer",
          "label": "What if we train it for 100 years?",
          "question": "Would it start to have feelings?",
          "why": "More training improves its patterns. Today’s AI calculates; more calculating isn’t feeling.",
          "translations": {
            "fr": {
              "label": "Et si on l’entraîne pendant 100 ans ?",
              "question": "Aurait-elle enfin des émotions ?",
              "why": "Plus d’entraînement améliore ses régularités. L’IA actuelle calcule, et calculer plus n’est pas ressentir."
            },
            "vi": {
              "label": "Nếu huấn luyện nó 100 năm thì sao?",
              "question": "Nó có bắt đầu biết cảm xúc không?",
              "why": "Học nhiều hơn thì nhận quy luật tốt hơn. AI ngày nay chỉ tính toán, tính nhiều hơn không phải là cảm nhận."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "Yes, but only happy ones",
              "translations": {
                "fr": {
                  "text": "Oui, mais seulement la joie"
                },
                "vi": {
                  "text": "Có, nhưng chỉ cảm xúc vui"
                }
              }
            },
            {
              "id": "b",
              "correct": true,
              "text": "No, it only gets better at patterns",
              "translations": {
                "fr": {
                  "text": "Non, elle repère juste mieux"
                },
                "vi": {
                  "text": "Không, chỉ giỏi quy luật hơn"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "Yes, after enough time",
              "translations": {
                "fr": {
                  "text": "Oui, au bout d’un moment"
                },
                "vi": {
                  "text": "Có, đủ lâu thì có"
                }
              }
            }
          ],
          "state": null
        },
        {
          "id": "says-i-feel",
          "label": "What if a chatbot writes “I feel lonely”?",
          "question": "What does that show?",
          "why": "People write such sentences often, so it learned to write them too.",
          "translations": {
            "fr": {
              "label": "Et si un chatbot écrit « Je me sens seul » ?",
              "question": "Qu’est-ce que cela montre ?",
              "why": "Les gens écrivent souvent ce genre de phrase : il a appris à l’écrire aussi."
            },
            "vi": {
              "label": "Nếu chatbot viết “Tớ thấy cô đơn” thì sao?",
              "question": "Điều đó cho thấy gì?",
              "why": "Con người hay viết câu như vậy nên nó học cách viết theo."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "It is really lonely",
              "translations": {
                "fr": {
                  "text": "Il est vraiment seul"
                },
                "vi": {
                  "text": "Nó cô đơn thật"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "It is broken",
              "translations": {
                "fr": {
                  "text": "Il est en panne"
                },
                "vi": {
                  "text": "Nó bị hỏng"
                }
              }
            },
            {
              "id": "c",
              "correct": true,
              "text": "It learned that sentence from people",
              "translations": {
                "fr": {
                  "text": "Il a appris cette phrase des gens"
                },
                "vi": {
                  "text": "Nó học câu đó từ con người"
                }
              }
            }
          ],
          "state": null
        }
      ],
      "recall": [
        {
          "id": "good-at",
          "question": "What is AI best at?",
          "why": "Patterns in data are its strength. Meaning and feelings aren’t.",
          "translations": {
            "fr": {
              "question": "En quoi l’IA est-elle la meilleure ?",
              "why": "Sa force, ce sont les régularités dans les données, pas le sens ni les émotions."
            },
            "vi": {
              "question": "AI giỏi nhất điều gì?",
              "why": "Điểm mạnh của nó là quy luật trong dữ liệu, không phải ý nghĩa hay cảm xúc."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": true,
              "text": "Finding patterns in data",
              "translations": {
                "fr": {
                  "text": "Repérer des régularités"
                },
                "vi": {
                  "text": "Tìm quy luật trong dữ liệu"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "Having new experiences",
              "translations": {
                "fr": {
                  "text": "Vivre des expériences"
                },
                "vi": {
                  "text": "Có trải nghiệm mới"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "Understanding feelings",
              "translations": {
                "fr": {
                  "text": "Comprendre les émotions"
                },
                "vi": {
                  "text": "Thấu hiểu cảm xúc"
                }
              }
            }
          ]
        },
        {
          "id": "partly-means",
          "question": "AI can do a job “partly”. What should we do?",
          "why": "Use its help, and let a person check the result.",
          "translations": {
            "fr": {
              "question": "L’IA fait une tâche « en partie ». Que faire ?",
              "why": "Profite de son aide, et fais vérifier par une personne."
            },
            "vi": {
              "question": "AI làm được việc “một phần”. Ta nên làm gì?",
              "why": "Dùng sự trợ giúp của nó và để con người kiểm tra."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "Trust it fully",
              "translations": {
                "fr": {
                  "text": "Lui faire confiance"
                },
                "vi": {
                  "text": "Tin hoàn toàn"
                }
              }
            },
            {
              "id": "b",
              "correct": true,
              "text": "Use it and check the result",
              "translations": {
                "fr": {
                  "text": "L’utiliser et vérifier"
                },
                "vi": {
                  "text": "Dùng và kiểm tra kết quả"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "Ban it for ever",
              "translations": {
                "fr": {
                  "text": "L’interdire"
                },
                "vi": {
                  "text": "Cấm hẳn"
                }
              }
            }
          ]
        }
      ]
    },
    "practice": {
      "question": "Can AI do this?",
      "translations": {
        "fr": {
          "question": "L’IA peut-elle faire ça ?"
        },
        "vi": {
          "question": "AI có làm được việc này không?"
        }
      },
      "options": [
        {
          "id": "can",
          "text": "AI can",
          "means": "It follows a pattern, and a slip does little harm",
          "translations": {
            "fr": {
              "text": "L’IA peut",
              "means": "Ça suit un modèle et une erreur est peu grave"
            },
            "vi": {
              "text": "AI làm được",
              "means": "Việc theo quy luật, sai một chút cũng không sao"
            }
          }
        },
        {
          "id": "cannot",
          "text": "AI can’t",
          "means": "It needs feelings or a real life",
          "translations": {
            "fr": {
              "text": "L’IA ne peut pas",
              "means": "Il faut des émotions ou une vraie vie"
            },
            "vi": {
              "text": "AI không làm được",
              "means": "Cần cảm xúc hoặc trải nghiệm thật"
            }
          }
        },
        {
          "id": "partly",
          "text": "Partly",
          "means": "AI can try, but it may miss the meaning or do harm, so a person checks",
          "translations": {
            "fr": {
              "text": "En partie",
              "means": "L’IA peut essayer, mais elle peut se tromper sur le sens ou nuire : une personne vérifie"
            },
            "vi": {
              "text": "Một phần",
              "means": "AI thử được nhưng có thể hiểu sai hoặc gây hại, nên cần người kiểm tra"
            }
          }
        }
      ],
      "items": [
        {
          "id": "q1",
          "answer": "can",
          "hint": "Is there a pattern in lots of data?",
          "text": "Suggest the next word on your keyboard",
          "why": "Likely next words are a pattern it has learned.",
          "translations": {
            "fr": {
              "text": "Proposer le mot suivant sur ton clavier",
              "why": "Les mots probables sont une régularité apprise.",
              "hint": "Y a-t-il une régularité dans beaucoup de données ?"
            },
            "vi": {
              "text": "Gợi ý từ tiếp theo trên bàn phím",
              "why": "Từ hay đi tiếp là quy luật nó đã học.",
              "hint": "Có quy luật nào trong nhiều dữ liệu không?"
            }
          }
        },
        {
          "id": "q2",
          "answer": "cannot",
          "hint": "Does this need a feeling?",
          "text": "Be proud of its own drawing",
          "why": "Pride is a feeling, and AI has none.",
          "translations": {
            "fr": {
              "text": "Être fière de son dessin",
              "why": "La fierté est une émotion, l’IA n’en a pas.",
              "hint": "Faut-il une émotion ?"
            },
            "vi": {
              "text": "Tự hào về bức vẽ của mình",
              "why": "Tự hào là cảm xúc, AI thì không có.",
              "hint": "Việc này có cần cảm xúc không?"
            }
          }
        },
        {
          "id": "q3",
          "answer": "partly",
          "hint": "Could a mistake hurt somebody?",
          "text": "Mark an essay fairly",
          "why": "It can find spelling errors but may miss an original idea.",
          "translations": {
            "fr": {
              "text": "Noter une rédaction avec justice",
              "why": "Elle trouve les fautes mais peut rater une idée originale.",
              "hint": "Une erreur peut-elle nuire à quelqu’un ?"
            },
            "vi": {
              "text": "Chấm bài văn công bằng",
              "why": "Nó tìm được lỗi chính tả nhưng có thể bỏ lỡ ý hay.",
              "hint": "Nếu sai có ai bị ảnh hưởng không?"
            }
          }
        },
        {
          "id": "q4",
          "answer": "can",
          "hint": null,
          "text": "Group 10,000 photos by what is in them",
          "why": "Sorting pictures by pattern is what it does fast.",
          "translations": {
            "fr": {
              "text": "Classer 10 000 photos par contenu",
              "why": "Trier des images par régularité, elle le fait vite."
            },
            "vi": {
              "text": "Xếp nhóm 10.000 ảnh theo nội dung",
              "why": "Xếp ảnh theo quy luật là việc nó làm rất nhanh."
            }
          }
        },
        {
          "id": "q5",
          "answer": "partly",
          "hint": null,
          "text": "Tell from a face whether someone is happy",
          "why": "It sees a smile, not the feeling. People also smile when they are nervous.",
          "translations": {
            "fr": {
              "text": "Dire d’après un visage si quelqu’un est heureux",
              "why": "Elle voit un sourire, pas l’émotion. On sourit aussi quand on est stressé."
            },
            "vi": {
              "text": "Nhìn mặt đoán ai đó có vui không",
              "why": "Nó thấy nụ cười chứ không thấy cảm xúc. Lo lắng người ta cũng cười."
            }
          }
        },
        {
          "id": "q6",
          "answer": "cannot",
          "hint": null,
          "text": "Remember its first day at school",
          "why": "It never lived that day. It can only write a made-up memory.",
          "translations": {
            "fr": {
              "text": "Se souvenir de sa première rentrée",
              "why": "Elle ne l’a jamais vécu. Elle peut seulement inventer un souvenir."
            },
            "vi": {
              "text": "Nhớ ngày đầu tiên đi học của mình",
              "why": "Nó chưa từng trải qua. Nó chỉ viết được ký ức bịa."
            }
          }
        },
        {
          "id": "q7",
          "answer": "partly",
          "hint": null,
          "text": "Answer a health question",
          "why": "It can explain general facts, but a doctor must check what is right for you.",
          "translations": {
            "fr": {
              "text": "Répondre à une question de santé",
              "why": "Elle explique des généralités, mais un médecin doit dire ce qui te convient."
            },
            "vi": {
              "text": "Trả lời câu hỏi sức khỏe",
              "why": "Nó giải thích điều chung, còn bác sĩ mới biết điều gì hợp với em."
            }
          }
        },
        {
          "id": "q8",
          "answer": "can",
          "hint": null,
          "text": "Play chess very well",
          "why": "Clear rules and huge numbers of games suit a computer.",
          "translations": {
            "fr": {
              "text": "Très bien jouer aux échecs",
              "why": "Des règles claires et d’innombrables parties conviennent à un ordinateur."
            },
            "vi": {
              "text": "Chơi cờ vua rất giỏi",
              "why": "Luật rõ ràng và vô số ván cờ rất hợp với máy tính."
            }
          }
        }
      ]
    }
  },
  {
    "slug": "feed-the-machine",
    "level": "secondary",
    "unit": 1,
    "number": 2,
    "mode": "train",
    "minutes": 10,
    "worked_example": null,
    "title": "Feed the machine",
    "summary": "Train a mango sorter, test it, and find the examples it is missing.",
    "goal": "See how the examples you choose decide what a machine gets right or wrong.",
    "task": "The sorter mixes up ripe and unripe mangoes. Add the examples it is missing and test it until it gets at least 9 of 10 right.",
    "hook": "Our mango sorter throws away sweet green mangoes and keeps hard yellow ones. What did we feed it?",
    "big_idea": "A machine learns from labelled examples. It compares each new thing with the examples it knows. If all its ripe mangoes are yellow, it learns “yellow means ripe”. Varied examples teach it what really matters, and a test on new mangoes shows what it learned.",
    "mission": "Write 6 example cards that would teach a friend “ripe” or “not ripe” for a fruit you have at home. Did you include a tricky one?",
    "translations": {
      "fr": {
        "title": "Nourris la machine",
        "summary": "Entraîne un trieur de mangues, teste-le et trouve les exemples qui manquent.",
        "goal": "Voir comment les exemples choisis décident de ce qu’une machine réussit ou rate.",
        "task": "La machine confond mangues mûres et pas mûres. Ajoute les exemples qui manquent et teste jusqu’à au moins 9 bonnes réponses sur 10.",
        "hook": "Notre trieur jette des mangues vertes bien sucrées et garde des jaunes toutes dures. Avec quoi l’a-t-on nourri ?",
        "big_idea": "Une machine apprend avec des exemples étiquetés. Elle compare chaque nouveauté aux exemples connus. Si toutes ses mangues mûres sont jaunes, elle apprend « jaune = mûr ». Des exemples variés lui montrent ce qui compte, et un test sur de nouvelles mangues révèle ce qu’elle a appris.",
        "mission": "Écris 6 cartes d’exemples pour apprendre à un ami « mûr » ou « pas mûr » avec un fruit de chez toi. As-tu mis un cas piège ?"
      },
      "vi": {
        "title": "Cho máy “ăn” dữ liệu",
        "summary": "Huấn luyện máy phân loại xoài, kiểm tra và tìm ví dụ còn thiếu.",
        "goal": "Thấy ví dụ em chọn quyết định máy đúng hay sai như thế nào.",
        "task": "Máy nhầm xoài chín với xoài chưa chín. Thêm ví dụ còn thiếu và kiểm tra đến khi đúng ít nhất 9/10 quả.",
        "hook": "Máy của ta bỏ xoài xanh chín ngọt và giữ xoài vàng còn cứng. Ta đã cho nó “ăn” gì vậy?",
        "big_idea": "Máy học từ ví dụ có nhãn. Nó so mỗi thứ mới với ví dụ đã biết. Nếu xoài chín nào cũng vàng, nó học “vàng là chín”. Ví dụ đa dạng dạy nó điều thật sự quan trọng, và thử với xoài mới cho thấy nó đã học gì.",
        "mission": "Viết 6 thẻ ví dụ để dạy bạn thế nào là “chín” hay “chưa chín” với một loại quả ở nhà. Em có thêm ca khó không?"
      }
    },
    "activity": {
      "mode": "train",
      "classes": [
        {
          "id": "ripe",
          "emoji": "🥭",
          "label": "Ripe",
          "translations": {
            "fr": {
              "label": "Mûre"
            },
            "vi": {
              "label": "Chín"
            }
          }
        },
        {
          "id": "unripe",
          "emoji": "🟢",
          "label": "Not ripe",
          "translations": {
            "fr": {
              "label": "Pas mûre"
            },
            "vi": {
              "label": "Chưa chín"
            }
          }
        }
      ],
      "examples": [
        {
          "id": "ripe-yellow",
          "emoji": "🥭",
          "answer": "ripe",
          "features": [
            9,
            8
          ],
          "label": "Yellow, soft",
          "translations": {
            "fr": {
              "label": "Jaune, tendre"
            },
            "vi": {
              "label": "Vàng, mềm"
            }
          }
        },
        {
          "id": "ripe-gold",
          "emoji": "🥭",
          "answer": "ripe",
          "features": [
            8,
            7
          ],
          "label": "Golden, soft",
          "translations": {
            "fr": {
              "label": "Dorée, tendre"
            },
            "vi": {
              "label": "Vàng óng, mềm"
            }
          }
        },
        {
          "id": "hard-green",
          "emoji": "🟢",
          "answer": "unripe",
          "features": [
            1,
            1
          ],
          "label": "Green, hard",
          "translations": {
            "fr": {
              "label": "Verte, dure"
            },
            "vi": {
              "label": "Xanh, cứng"
            }
          }
        },
        {
          "id": "ripe-orange",
          "emoji": "🥭",
          "answer": "ripe",
          "features": [
            10,
            8
          ],
          "label": "Orange, soft",
          "translations": {
            "fr": {
              "label": "Orange, tendre"
            },
            "vi": {
              "label": "Cam, mềm"
            }
          }
        },
        {
          "id": "hard-green-small",
          "emoji": "🟢",
          "answer": "unripe",
          "features": [
            2,
            1
          ],
          "label": "Small, green, hard",
          "translations": {
            "fr": {
              "label": "Petite, verte, dure"
            },
            "vi": {
              "label": "Nhỏ, xanh, cứng"
            }
          }
        },
        {
          "id": "ripe-green",
          "emoji": "🍏",
          "answer": "ripe",
          "features": [
            2,
            8
          ],
          "label": "Green skin, soft",
          "translations": {
            "fr": {
              "label": "Peau verte, tendre"
            },
            "vi": {
              "label": "Vỏ xanh, mềm"
            }
          }
        },
        {
          "id": "hard-yellow",
          "emoji": "🟡",
          "answer": "unripe",
          "features": [
            7,
            1
          ],
          "label": "Yellow skin, hard",
          "translations": {
            "fr": {
              "label": "Peau jaune, dure"
            },
            "vi": {
              "label": "Vỏ vàng, cứng"
            }
          }
        }
      ],
      "tests": [
        {
          "id": "new-ripe-1",
          "emoji": "🥭",
          "answer": "ripe",
          "features": [
            9,
            9
          ],
          "label": "Bright yellow, very soft",
          "translations": {
            "fr": {
              "label": "Jaune vif, très tendre"
            },
            "vi": {
              "label": "Vàng tươi, rất mềm"
            }
          }
        },
        {
          "id": "new-hard-3",
          "emoji": "🟢",
          "answer": "unripe",
          "features": [
            0,
            1
          ],
          "label": "Dark green, hard",
          "translations": {
            "fr": {
              "label": "Vert foncé, dure"
            },
            "vi": {
              "label": "Xanh đậm, cứng"
            }
          }
        },
        {
          "id": "new-ripe-2",
          "emoji": "🥭",
          "answer": "ripe",
          "features": [
            8,
            8
          ],
          "label": "Yellow, soft, with spots",
          "translations": {
            "fr": {
              "label": "Jaune, tendre, à taches"
            },
            "vi": {
              "label": "Vàng, mềm, có đốm"
            }
          }
        },
        {
          "id": "new-green-ripe-1",
          "emoji": "🍏",
          "answer": "ripe",
          "features": [
            1,
            7
          ],
          "label": "Green, soft, sweet smell",
          "translations": {
            "fr": {
              "label": "Verte, tendre, parfumée"
            },
            "vi": {
              "label": "Xanh, mềm, thơm ngọt"
            }
          }
        },
        {
          "id": "new-yellow-hard-1",
          "emoji": "🟡",
          "answer": "unripe",
          "features": [
            7,
            2
          ],
          "label": "Yellow but hard",
          "translations": {
            "fr": {
              "label": "Jaune mais dure"
            },
            "vi": {
              "label": "Vàng nhưng cứng"
            }
          }
        },
        {
          "id": "new-hard-2",
          "emoji": "🟢",
          "answer": "unripe",
          "features": [
            2,
            2
          ],
          "label": "Green, hard, long",
          "translations": {
            "fr": {
              "label": "Verte, dure, allongée"
            },
            "vi": {
              "label": "Xanh, cứng, dài"
            }
          }
        },
        {
          "id": "new-hard-1",
          "emoji": "🟢",
          "answer": "unripe",
          "features": [
            1,
            2
          ],
          "label": "Green, hard, tiny",
          "translations": {
            "fr": {
              "label": "Verte, dure, minuscule"
            },
            "vi": {
              "label": "Xanh, cứng, bé xíu"
            }
          }
        },
        {
          "id": "new-yellow-hard-2",
          "emoji": "🟡",
          "answer": "unripe",
          "features": [
            8,
            3
          ],
          "label": "Yellow, hard, heavy",
          "translations": {
            "fr": {
              "label": "Jaune, dure, lourde"
            },
            "vi": {
              "label": "Vàng, cứng, nặng"
            }
          }
        },
        {
          "id": "new-ripe-3",
          "emoji": "🥭",
          "answer": "ripe",
          "features": [
            10,
            7
          ],
          "label": "Deep orange, soft",
          "translations": {
            "fr": {
              "label": "Orange foncé, tendre"
            },
            "vi": {
              "label": "Cam đậm, mềm"
            }
          }
        },
        {
          "id": "new-green-ripe-2",
          "emoji": "🍏",
          "answer": "ripe",
          "features": [
            2,
            6
          ],
          "label": "Green, a little soft",
          "translations": {
            "fr": {
              "label": "Verte, un peu tendre"
            },
            "vi": {
              "label": "Xanh, hơi mềm"
            }
          }
        }
      ],
      "start": [
        "ripe-yellow",
        "ripe-gold",
        "hard-green"
      ],
      "target": 9
    },
    "learning": {
      "prediction": {
        "id": "guess",
        "question": "It knows 2 yellow ripe mangoes and 1 green hard one. What will it say about a soft green mango?",
        "why": "The nearest example it knows is the green, hard one, so it copies that label. Nobody showed it a ripe green mango.",
        "translations": {
          "fr": {
            "question": "Elle connaît 2 mangues jaunes mûres et 1 verte dure. Que dira-t-elle d’une mangue verte et tendre ?",
            "why": "L’exemple connu le plus proche est la verte dure : elle recopie son étiquette. Personne ne lui a montré de mangue verte mûre."
          },
          "vi": {
            "question": "Nó biết 2 quả vàng chín và 1 quả xanh cứng. Nó nói gì về quả xanh mà mềm?",
            "why": "Ví dụ gần nhất nó biết là quả xanh cứng nên nó chép nhãn đó. Chưa ai cho nó xem xoài xanh mà chín."
          }
        },
        "options": [
          {
            "id": "a",
            "correct": false,
            "text": "“I don’t know”",
            "translations": {
              "fr": {
                "text": "« Je ne sais pas »"
              },
              "vi": {
                "text": "“Tôi không biết”"
              }
            }
          },
          {
            "id": "b",
            "correct": false,
            "text": "Ripe",
            "translations": {
              "fr": {
                "text": "Mûre"
              },
              "vi": {
                "text": "Chín"
              }
            }
          },
          {
            "id": "c",
            "correct": true,
            "text": "Not ripe",
            "translations": {
              "fr": {
                "text": "Pas mûre"
              },
              "vi": {
                "text": "Chưa chín"
              }
            }
          }
        ]
      },
      "what_ifs": [
        {
          "id": "more-same",
          "label": "What if we add more yellow ripe mangoes?",
          "question": "Will soft green mangoes be right now?",
          "why": "More of the same teaches nothing new. Variety helps, not just quantity.",
          "translations": {
            "fr": {
              "label": "Et si on ajoute encore des mangues jaunes mûres ?",
              "question": "Les vertes tendres seront-elles bien classées ?",
              "why": "Plus de la même chose n’apprend rien. C’est la variété qui aide, pas juste la quantité."
            },
            "vi": {
              "label": "Nếu thêm nhiều xoài vàng chín nữa thì sao?",
              "question": "Xoài xanh mềm có được xếp đúng không?",
              "why": "Thêm ví dụ giống nhau không dạy được gì mới. Đa dạng mới giúp, không chỉ số lượng."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": true,
              "text": "No, still wrong",
              "translations": {
                "fr": {
                  "text": "Non, toujours faux"
                },
                "vi": {
                  "text": "Không, vẫn sai"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "Only on sunny days",
              "translations": {
                "fr": {
                  "text": "Seulement s’il fait beau"
                },
                "vi": {
                  "text": "Chỉ hôm trời nắng"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "Yes, all right",
              "translations": {
                "fr": {
                  "text": "Oui, tout est juste"
                },
                "vi": {
                  "text": "Có, đúng hết"
                }
              }
            }
          ],
          "state": {
            "mode": "train",
            "training": [
              "ripe-yellow",
              "ripe-gold",
              "hard-green",
              "ripe-orange"
            ],
            "tests": [
              [
                "ripe-yellow",
                "ripe-gold",
                "hard-green",
                "ripe-orange"
              ]
            ]
          }
        },
        {
          "id": "same-test",
          "label": "What if we test it only on mangoes it has seen?",
          "question": "Does a perfect score prove it learned well?",
          "why": "It may just remember them. Only new mangoes show what it really learned.",
          "translations": {
            "fr": {
              "label": "Et si on la teste seulement sur des mangues déjà vues ?",
              "question": "Un score parfait prouve-t-il qu’elle a bien appris ?",
              "why": "Elle peut juste s’en souvenir. Seules de nouvelles mangues montrent ce qu’elle a appris."
            },
            "vi": {
              "label": "Nếu chỉ thử với xoài nó đã thấy thì sao?",
              "question": "Điểm tuyệt đối có chứng tỏ nó học tốt không?",
              "why": "Nó có thể chỉ nhớ lại. Chỉ xoài mới mới cho biết nó học được gì."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "Yes, if it is fast",
              "translations": {
                "fr": {
                  "text": "Oui, si elle est rapide"
                },
                "vi": {
                  "text": "Có, nếu nó chạy nhanh"
                }
              }
            },
            {
              "id": "b",
              "correct": true,
              "text": "No, test on new ones",
              "translations": {
                "fr": {
                  "text": "Non, il faut du nouveau"
                },
                "vi": {
                  "text": "Không, phải thử quả mới"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "Yes, 100% is proof",
              "translations": {
                "fr": {
                  "text": "Oui, 100 %, c’est une preuve"
                },
                "vi": {
                  "text": "Có, 100% là bằng chứng"
                }
              }
            }
          ],
          "state": null
        }
      ],
      "recall": [
        {
          "id": "what-to-add",
          "question": "A machine fails on ripe green mangoes. What should you add?",
          "why": "Add the kind of example that is missing, with the right label.",
          "translations": {
            "fr": {
              "question": "Une machine se trompe sur les mangues vertes mûres. Qu’ajouter ?",
              "why": "Ajoute le type d’exemple qui manque, avec la bonne étiquette."
            },
            "vi": {
              "question": "Máy nhận sai xoài xanh chín. Nên thêm gì?",
              "why": "Thêm đúng loại ví dụ còn thiếu, kèm nhãn đúng."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "A faster computer",
              "translations": {
                "fr": {
                  "text": "Un ordinateur plus rapide"
                },
                "vi": {
                  "text": "Máy tính nhanh hơn"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "More yellow mangoes",
              "translations": {
                "fr": {
                  "text": "Plus de mangues jaunes"
                },
                "vi": {
                  "text": "Thêm xoài vàng"
                }
              }
            },
            {
              "id": "c",
              "correct": true,
              "text": "Ripe green mangoes",
              "translations": {
                "fr": {
                  "text": "Des mangues vertes mûres"
                },
                "vi": {
                  "text": "Xoài xanh đã chín"
                }
              }
            }
          ]
        },
        {
          "id": "why-new-test",
          "question": "Why test with new examples?",
          "why": "Old examples only show what it remembers.",
          "translations": {
            "fr": {
              "question": "Pourquoi tester avec de nouveaux exemples ?",
              "why": "Les anciens montrent seulement ce qu’elle a retenu."
            },
            "vi": {
              "question": "Vì sao phải thử bằng ví dụ mới?",
              "why": "Ví dụ cũ chỉ cho biết nó nhớ gì."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": true,
              "text": "To see if it learned the pattern",
              "translations": {
                "fr": {
                  "text": "Pour voir si elle a compris"
                },
                "vi": {
                  "text": "Để xem nó có học được quy luật"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "To teach it jokes",
              "translations": {
                "fr": {
                  "text": "Pour lui apprendre des blagues"
                },
                "vi": {
                  "text": "Để dạy nó đùa"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "To make it bigger",
              "translations": {
                "fr": {
                  "text": "Pour la rendre plus grosse"
                },
                "vi": {
                  "text": "Để nó to hơn"
                }
              }
            }
          ]
        }
      ]
    },
    "practice": {
      "question": "What does this do to the machine’s learning?",
      "translations": {
        "fr": {
          "question": "Quel effet cela a-t-il sur l’apprentissage de la machine ?"
        },
        "vi": {
          "question": "Việc này ảnh hưởng thế nào đến việc học của máy?"
        }
      },
      "options": [
        {
          "id": "helps",
          "text": "Better learning",
          "means": "It adds something missing or corrects an error",
          "translations": {
            "fr": {
              "text": "Apprend mieux",
              "means": "Ça ajoute ce qui manque ou corrige une erreur"
            },
            "vi": {
              "text": "Học tốt hơn",
              "means": "Bổ sung điều còn thiếu hoặc sửa lỗi"
            }
          }
        },
        {
          "id": "nothing",
          "text": "No real change",
          "means": "The machine sees nothing new",
          "translations": {
            "fr": {
              "text": "Rien ne change",
              "means": "La machine ne voit rien de nouveau"
            },
            "vi": {
              "text": "Không khác gì",
              "means": "Máy không thấy gì mới"
            }
          }
        },
        {
          "id": "harms",
          "text": "Worse learning",
          "means": "Wrong labels, or something important is left out",
          "translations": {
            "fr": {
              "text": "Apprend moins bien",
              "means": "De faux noms, ou un oubli important"
            },
            "vi": {
              "text": "Học tệ hơn",
              "means": "Nhãn sai, hoặc thiếu phần quan trọng"
            }
          }
        }
      ],
      "items": [
        {
          "id": "q1",
          "answer": "helps",
          "hint": "Is something missing from the data?",
          "text": "Adding photos taken at night to a bike detector trained only by day",
          "why": "Night was missing, so the new photos fill a gap.",
          "translations": {
            "fr": {
              "text": "Ajouter des photos de nuit à un détecteur de vélos entraîné de jour",
              "why": "La nuit manquait : les photos comblent un trou.",
              "hint": "Manque-t-il quelque chose ?"
            },
            "vi": {
              "text": "Thêm ảnh ban đêm cho máy nhận xe đạp chỉ học ảnh ban ngày",
              "why": "Trước đó thiếu cảnh đêm nên ảnh mới lấp chỗ trống.",
              "hint": "Dữ liệu có thiếu gì không?"
            }
          }
        },
        {
          "id": "q2",
          "answer": "harms",
          "hint": "Are the labels right?",
          "text": "Labelling half the wolves as dogs",
          "why": "Wrong labels teach wrong answers.",
          "translations": {
            "fr": {
              "text": "Étiqueter la moitié des loups comme chiens",
              "why": "De fausses étiquettes apprennent de fausses réponses.",
              "hint": "Les étiquettes sont-elles justes ?"
            },
            "vi": {
              "text": "Dán nhãn “chó” cho một nửa số sói",
              "why": "Nhãn sai dạy ra câu trả lời sai.",
              "hint": "Nhãn có đúng không?"
            }
          }
        },
        {
          "id": "q3",
          "answer": "nothing",
          "hint": "Does it see anything new?",
          "text": "Copying the same photo 50 times",
          "why": "50 copies still show just one thing.",
          "translations": {
            "fr": {
              "text": "Copier 50 fois la même photo",
              "why": "50 copies montrent toujours une seule chose.",
              "hint": "Voit-elle du nouveau ?"
            },
            "vi": {
              "text": "Chép một tấm ảnh 50 lần",
              "why": "50 bản sao vẫn chỉ cho thấy một thứ.",
              "hint": "Nó có thấy gì mới không?"
            }
          }
        },
        {
          "id": "q4",
          "answer": "helps",
          "hint": null,
          "text": "Recording voices of children, not only adults",
          "why": "Now it can learn how children sound too.",
          "translations": {
            "fr": {
              "text": "Enregistrer des voix d’enfants, pas seulement d’adultes",
              "why": "Elle apprend aussi comment parlent les enfants."
            },
            "vi": {
              "text": "Thu cả giọng trẻ em, không chỉ người lớn",
              "why": "Giờ nó học được cả giọng trẻ em."
            }
          }
        },
        {
          "id": "q5",
          "answer": "harms",
          "hint": null,
          "text": "Removing every picture of left-handed writing",
          "why": "Now a whole group is missing.",
          "translations": {
            "fr": {
              "text": "Retirer toutes les images d’écriture de gauchers",
              "why": "Tout un groupe disparaît."
            },
            "vi": {
              "text": "Bỏ hết ảnh chữ viết của người thuận tay trái",
              "why": "Thế là thiếu hẳn một nhóm người."
            }
          }
        },
        {
          "id": "q6",
          "answer": "helps",
          "hint": null,
          "text": "Correcting wrong labels before training",
          "why": "Clean labels give it a better teacher.",
          "translations": {
            "fr": {
              "text": "Corriger les fausses étiquettes avant l’entraînement",
              "why": "De bonnes étiquettes sont un meilleur professeur."
            },
            "vi": {
              "text": "Sửa nhãn sai trước khi huấn luyện",
              "why": "Nhãn đúng giống như có thầy giỏi hơn."
            }
          }
        },
        {
          "id": "q7",
          "answer": "nothing",
          "hint": null,
          "text": "Giving the machine a cooler name",
          "why": "It learns from data, not from its name.",
          "translations": {
            "fr": {
              "text": "Donner un nom plus cool à la machine",
              "why": "Elle apprend des données, pas de son nom."
            },
            "vi": {
              "text": "Đặt cho máy cái tên ngầu hơn",
              "why": "Nó học từ dữ liệu, không phải từ cái tên."
            }
          }
        },
        {
          "id": "q8",
          "answer": "harms",
          "hint": null,
          "text": "Training a plant app only with perfect garden photos",
          "why": "Real plants are torn, wet or half hidden. It won’t know them.",
          "translations": {
            "fr": {
              "text": "Entraîner une appli de plantes seulement avec de belles photos de jardin",
              "why": "Les vraies plantes sont abîmées, mouillées ou cachées. Elle ne les reconnaîtra pas."
            },
            "vi": {
              "text": "Chỉ dạy ứng dụng cây cối bằng ảnh vườn hoàn hảo",
              "why": "Cây thật bị rách, ướt hay khuất một nửa. Nó sẽ không nhận ra."
            }
          }
        }
      ]
    }
  },
  {
    "slug": "the-perfect-essay",
    "level": "secondary",
    "unit": 2,
    "number": 3,
    "mode": "story",
    "minutes": 8,
    "worked_example": null,
    "title": "The perfect essay",
    "summary": "Help Tim use AI without letting it do his thinking.",
    "goal": "Use AI to help you think, without letting it do the thinking.",
    "task": "Tim has a story to write. In each of the 4 scenes, choose what helps him learn and stay honest.",
    "hook": "Tim’s story gets top marks. Then the teacher asks, “Where did your idea come from?” and he has no answer.",
    "big_idea": "You learn by the effort: trying, getting stuck, fixing. If AI does that part, the page is full but your head isn’t. Use AI like a coach. Try first, ask for hints or questions, check what it says, and follow your school’s rules about saying you used it.",
    "mission": "Choose a small task. Do it alone first, then ask AI or an adult to do the same one. Compare: which way made you think more?",
    "translations": {
      "fr": {
        "title": "La rédaction parfaite",
        "summary": "Aide Tim à utiliser l’IA sans qu’elle pense à sa place.",
        "goal": "Utiliser l’IA pour mieux réfléchir, sans la laisser réfléchir à ta place.",
        "task": "Tim doit écrire une histoire. Dans chacune des 4 scènes, choisis ce qui l’aide à apprendre et à rester honnête.",
        "hook": "L’histoire de Tim a la meilleure note. Puis la prof demande : « D’où vient ton idée ? » et il ne sait pas répondre.",
        "big_idea": "On apprend grâce à l’effort : essayer, bloquer, corriger. Si l’IA fait cette partie, la page est pleine mais pas ta tête. Utilise-la comme un coach. Essaie d’abord, demande des indices, vérifie, et respecte les règles de ton école pour dire que tu l’as utilisée.",
        "mission": "Choisis une petite tâche. Fais-la seul, puis demande-la à une IA ou à un adulte. Compare : quelle méthode t’a fait plus réfléchir ?"
      },
      "vi": {
        "title": "Bài văn hoàn hảo",
        "summary": "Giúp Tim dùng AI mà không để nó nghĩ hộ.",
        "goal": "Dùng AI để nghĩ tốt hơn mà không để nó nghĩ hộ.",
        "task": "Tim phải viết một câu chuyện. Ở mỗi cảnh trong 4 cảnh, chọn cách giúp Tim học được và trung thực.",
        "hook": "Truyện của Tim được điểm cao nhất. Rồi cô hỏi: “Em lấy ý từ đâu?” và Tim không trả lời được.",
        "big_idea": "Ta học nhờ nỗ lực: thử, bí, rồi sửa. Nếu AI làm phần đó thì trang giấy đầy mà đầu thì trống. Hãy dùng AI như huấn luyện viên: thử trước, xin gợi ý, kiểm tra điều nó nói và theo quy định của trường về việc nói rõ đã dùng AI.",
        "mission": "Chọn một bài nhỏ. Tự làm trước, rồi nhờ AI hoặc người lớn làm cùng bài đó. So sánh: cách nào khiến em suy nghĩ nhiều hơn?"
      }
    },
    "activity": {
      "mode": "story",
      "scenes": [
        {
          "id": "blank-page",
          "text": "Homework: write a fantasy story by Friday. Tim stares at a blank page. What is his best first move?",
          "translations": {
            "fr": {
              "text": "Devoir : écrire une histoire fantastique pour vendredi. Tim fixe la page blanche. Que faire d’abord ?"
            },
            "vi": {
              "text": "Bài tập: viết truyện giả tưởng trước thứ Sáu. Tim nhìn trang giấy trắng. Nên làm gì trước?"
            }
          },
          "choices": [
            {
              "id": "a",
              "good": false,
              "text": "Wait for a perfect idea",
              "result": "Thursday night arrives and the page is still blank. Choose again.",
              "translations": {
                "fr": {
                  "text": "Attendre l’idée parfaite",
                  "result": "Jeudi soir, la page est toujours vide. Choisis encore."
                },
                "vi": {
                  "text": "Chờ ý tưởng hoàn hảo",
                  "result": "Tối thứ Năm trang giấy vẫn trống. Chọn lại nhé."
                }
              }
            },
            {
              "id": "b",
              "good": true,
              "text": "Write down 3 rough ideas of his own",
              "result": "Messy is fine. “A lighthouse that forgets” is already Tim’s.",
              "translations": {
                "fr": {
                  "text": "Noter 3 idées à lui, même brouillonnes",
                  "result": "Le brouillon, c’est bien. « Un phare qui oublie » est déjà à Tim."
                },
                "vi": {
                  "text": "Ghi ra 3 ý tưởng thô của mình",
                  "result": "Lộn xộn cũng được. “Ngọn hải đăng hay quên” đã là của Tim."
                }
              }
            },
            {
              "id": "c",
              "good": false,
              "text": "Ask AI to write the whole story",
              "result": "Done in 5 seconds, and Tim has practised nothing. Choose again.",
              "translations": {
                "fr": {
                  "text": "Demander toute l’histoire à l’IA",
                  "result": "Fini en 5 secondes, et Tim n’a rien appris. Choisis encore."
                },
                "vi": {
                  "text": "Nhờ AI viết cả truyện",
                  "result": "Xong trong 5 giây và Tim chẳng luyện được gì. Chọn lại nhé."
                }
              }
            }
          ]
        },
        {
          "id": "stuck-middle",
          "text": "His hero is stuck in the lighthouse and so is Tim. What should he ask AI?",
          "translations": {
            "fr": {
              "text": "Son héros est coincé dans le phare, et Tim aussi. Que demander à l’IA ?"
            },
            "vi": {
              "text": "Nhân vật kẹt trong hải đăng và Tim cũng bí. Nên hỏi AI gì?"
            }
          },
          "choices": [
            {
              "id": "a",
              "good": false,
              "text": "“Write the next page for me”",
              "result": "It fits, but it doesn’t sound like Tim. Choose again.",
              "translations": {
                "fr": {
                  "text": "« Écris la page suivante »",
                  "result": "Ça colle, mais ça ne ressemble pas à Tim. Choisis encore."
                },
                "vi": {
                  "text": "“Viết trang tiếp theo hộ tớ”",
                  "result": "Khớp đấy, nhưng không giống giọng Tim. Chọn lại nhé."
                }
              }
            },
            {
              "id": "b",
              "good": false,
              "text": "“Is my story good?”",
              "result": "“It’s wonderful!” Nice, but it doesn’t help him write. Choose again.",
              "translations": {
                "fr": {
                  "text": "« Mon histoire est-elle bien ? »",
                  "result": "« Elle est géniale ! » Gentil, mais ça n’aide pas à écrire. Choisis encore."
                },
                "vi": {
                  "text": "“Truyện tớ hay không?”",
                  "result": "“Tuyệt vời!” Nghe vui nhưng không giúp Tim viết tiếp. Chọn lại nhé."
                }
              }
            },
            {
              "id": "c",
              "good": true,
              "text": "“Ask me 3 questions about my hero”",
              "result": "“What is he afraid of?” Suddenly Tim knows what happens next.",
              "translations": {
                "fr": {
                  "text": "« Pose-moi 3 questions sur mon héros »",
                  "result": "« De quoi a-t-il peur ? » D’un coup, Tim connaît la suite."
                },
                "vi": {
                  "text": "“Hỏi tớ 3 câu về nhân vật của tớ”",
                  "result": "“Cậu ấy sợ gì?” Bỗng nhiên Tim biết chuyện tiếp theo."
                }
              }
            }
          ]
        },
        {
          "id": "a-fact",
          "text": "AI says every lighthouse lamp is red. Tim wants to use it. What now?",
          "translations": {
            "fr": {
              "text": "L’IA affirme que toutes les lampes de phare sont rouges. Tim veut l’écrire. Que faire ?"
            },
            "vi": {
              "text": "AI nói đèn hải đăng nào cũng màu đỏ. Tim muốn dùng. Giờ sao?"
            }
          },
          "choices": [
            {
              "id": "a",
              "good": true,
              "text": "Check it in another source",
              "result": "Many are white! AI sounded sure and was wrong.",
              "translations": {
                "fr": {
                  "text": "Vérifier dans une autre source",
                  "result": "Beaucoup sont blanches ! L’IA semblait sûre et se trompait."
                },
                "vi": {
                  "text": "Kiểm tra ở nguồn khác",
                  "result": "Nhiều đèn màu trắng! AI nói chắc nịch mà lại sai."
                }
              }
            },
            {
              "id": "b",
              "good": false,
              "text": "Use it: AI sounds sure",
              "result": "Sounding sure isn’t being right. Choose again.",
              "translations": {
                "fr": {
                  "text": "L’écrire : l’IA a l’air sûre",
                  "result": "Avoir l’air sûr n’est pas avoir raison. Choisis encore."
                },
                "vi": {
                  "text": "Dùng luôn: AI nghe rất chắc chắn",
                  "result": "Nghe chắc chắn không có nghĩa là đúng. Chọn lại nhé."
                }
              }
            },
            {
              "id": "c",
              "good": false,
              "text": "Ask the same AI, “Are you sure?”",
              "result": "It can repeat the same mistake. Look somewhere else. Choose again.",
              "translations": {
                "fr": {
                  "text": "Demander à la même IA « Tu es sûre ? »",
                  "result": "Elle peut répéter l’erreur. Cherche ailleurs. Choisis encore."
                },
                "vi": {
                  "text": "Hỏi lại chính AI đó “Chắc không?”",
                  "result": "Nó có thể lặp lại lỗi. Hãy tìm nơi khác. Chọn lại nhé."
                }
              }
            }
          ]
        },
        {
          "id": "hand-in",
          "text": "The story is done. AI asked questions; Tim wrote every line. The school asks students to say if they used AI.",
          "translations": {
            "fr": {
              "text": "L’histoire est finie. L’IA a posé des questions, Tim a tout écrit. L’école demande de signaler l’usage de l’IA."
            },
            "vi": {
              "text": "Truyện xong rồi. AI đặt câu hỏi, Tim viết từng dòng. Trường yêu cầu học sinh nói rõ nếu có dùng AI."
            }
          },
          "choices": [
            {
              "id": "a",
              "good": false,
              "text": "Say nothing: nobody will know",
              "result": "If it comes out, people will doubt the work that really was his. Choose again.",
              "translations": {
                "fr": {
                  "text": "Ne rien dire : personne ne saura",
                  "result": "Si ça se sait, on doutera même de son vrai travail. Choisis encore."
                },
                "vi": {
                  "text": "Không nói gì: chẳng ai biết",
                  "result": "Nếu lộ ra, người ta sẽ nghi cả phần Tim tự làm. Chọn lại nhé."
                }
              }
            },
            {
              "id": "b",
              "good": true,
              "text": "Add a note: “AI asked me questions”",
              "result": "Honest, and now Tim can explain every idea in it.",
              "translations": {
                "fr": {
                  "text": "Ajouter : « L’IA m’a posé des questions »",
                  "result": "Honnête, et Tim peut expliquer chaque idée."
                },
                "vi": {
                  "text": "Ghi chú: “AI đã đặt câu hỏi cho em”",
                  "result": "Thật thà, và giờ Tim giải thích được từng ý."
                }
              }
            },
            {
              "id": "c",
              "good": false,
              "text": "Delete it and start again",
              "result": "No need: using AI as a coach was allowed. Choose again.",
              "translations": {
                "fr": {
                  "text": "Tout effacer et recommencer",
                  "result": "Inutile : l’IA comme coach était permise. Choisis encore."
                },
                "vi": {
                  "text": "Xóa đi làm lại",
                  "result": "Không cần: được phép dùng AI làm huấn luyện viên mà. Chọn lại nhé."
                }
              }
            }
          ]
        }
      ]
    },
    "learning": {
      "prediction": {
        "id": "guess",
        "question": "Tim lets AI write all his homework for a month. What happens in a test without AI?",
        "why": "Good marks on homework hid the missing practice. The test shows what is in Tim’s own head.",
        "translations": {
          "fr": {
            "question": "Tim laisse l’IA faire ses devoirs pendant un mois. Et au contrôle sans IA ?",
            "why": "Les bonnes notes cachaient le manque d’entraînement. Le contrôle montre ce que Tim sait vraiment."
          },
          "vi": {
            "question": "Tim để AI làm bài tập cả tháng. Kiểm tra không có AI thì sao?",
            "why": "Điểm bài tập cao che đi việc thiếu luyện tập. Bài kiểm tra cho thấy trong đầu Tim có gì."
          }
        },
        "options": [
          {
            "id": "a",
            "correct": false,
            "text": "Nothing changes",
            "translations": {
              "fr": {
                "text": "Rien ne change"
              },
              "vi": {
                "text": "Không có gì thay đổi"
              }
            }
          },
          {
            "id": "b",
            "correct": false,
            "text": "He does better than before",
            "translations": {
              "fr": {
                "text": "Il réussit mieux qu’avant"
              },
              "vi": {
                "text": "Tim làm tốt hơn trước"
              }
            }
          },
          {
            "id": "c",
            "correct": true,
            "text": "He struggles: he didn’t practise",
            "translations": {
              "fr": {
                "text": "Il a du mal : il ne s’est pas entraîné"
              },
              "vi": {
                "text": "Tim chật vật vì không luyện tập"
              }
            }
          }
        ]
      },
      "what_ifs": [
        {
          "id": "explain-test",
          "label": "What if Tim must explain his text aloud?",
          "question": "Which text is easy to explain?",
          "why": "If you made the choices, you know the reasons.",
          "translations": {
            "fr": {
              "label": "Et si Tim doit expliquer son texte à l’oral ?",
              "question": "Quel texte est facile à expliquer ?",
              "why": "Si tu as fait les choix, tu en connais les raisons."
            },
            "vi": {
              "label": "Nếu Tim phải giải thích bài bằng lời thì sao?",
              "question": "Bài nào dễ giải thích?",
              "why": "Nếu em tự lựa chọn, em biết lý do."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": true,
              "text": "The one he wrote himself",
              "translations": {
                "fr": {
                  "text": "Celui qu’il a écrit"
                },
                "vi": {
                  "text": "Bài Tim tự viết"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "The one AI wrote",
              "translations": {
                "fr": {
                  "text": "Celui de l’IA"
                },
                "vi": {
                  "text": "Bài AI viết"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "Both the same",
              "translations": {
                "fr": {
                  "text": "Les deux pareil"
                },
                "vi": {
                  "text": "Cả hai như nhau"
                }
              }
            }
          ],
          "state": null
        },
        {
          "id": "ai-after",
          "label": "What if Tim uses AI only after his first draft?",
          "question": "What does he still practise?",
          "why": "The hard thinking is done first; AI then helps him polish.",
          "translations": {
            "fr": {
              "label": "Et si Tim n’utilise l’IA qu’après son brouillon ?",
              "question": "Que travaille-t-il quand même ?",
              "why": "Le plus dur est fait d’abord ; l’IA aide ensuite à améliorer."
            },
            "vi": {
              "label": "Nếu Tim chỉ dùng AI sau bản nháp đầu thì sao?",
              "question": "Tim vẫn luyện được gì?",
              "why": "Phần suy nghĩ khó đã làm trước; AI chỉ giúp trau chuốt."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "Only typing",
              "translations": {
                "fr": {
                  "text": "Seulement taper"
                },
                "vi": {
                  "text": "Chỉ gõ phím"
                }
              }
            },
            {
              "id": "b",
              "correct": true,
              "text": "Finding and ordering his ideas",
              "translations": {
                "fr": {
                  "text": "Trouver et organiser ses idées"
                },
                "vi": {
                  "text": "Tìm và sắp xếp ý tưởng"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "Nothing",
              "translations": {
                "fr": {
                  "text": "Rien"
                },
                "vi": {
                  "text": "Không gì cả"
                }
              }
            }
          ],
          "state": null
        }
      ],
      "recall": [
        {
          "id": "coach-use",
          "question": "Which request uses AI like a coach?",
          "why": "A question or a hint leaves the work to you.",
          "translations": {
            "fr": {
              "question": "Quelle demande utilise l’IA comme un coach ?",
              "why": "Une question ou un indice te laisse le travail."
            },
            "vi": {
              "question": "Câu nào dùng AI như huấn luyện viên?",
              "why": "Câu hỏi hay gợi ý vẫn để em tự làm."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "“Finish it for me”",
              "translations": {
                "fr": {
                  "text": "« Termine à ma place »"
                },
                "vi": {
                  "text": "“Làm nốt hộ tớ”"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "“Write my answer”",
              "translations": {
                "fr": {
                  "text": "« Écris ma réponse »"
                },
                "vi": {
                  "text": "“Viết câu trả lời cho tớ”"
                }
              }
            },
            {
              "id": "c",
              "correct": true,
              "text": "“Quiz me on this chapter”",
              "translations": {
                "fr": {
                  "text": "« Interroge-moi sur ce chapitre »"
                },
                "vi": {
                  "text": "“Đố tớ về chương này”"
                }
              }
            }
          ]
        },
        {
          "id": "understood",
          "question": "How can you tell that you really understood?",
          "why": "Explaining without looking is a strong test.",
          "translations": {
            "fr": {
              "question": "Comment savoir que tu as vraiment compris ?",
              "why": "Expliquer sans regarder est un vrai test."
            },
            "vi": {
              "question": "Làm sao biết em thật sự hiểu?",
              "why": "Giải thích mà không nhìn là phép thử tốt."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": true,
              "text": "I can explain it in my own words",
              "translations": {
                "fr": {
                  "text": "Je peux l’expliquer avec mes mots"
                },
                "vi": {
                  "text": "Em giải thích được bằng lời mình"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "AI said it was good",
              "translations": {
                "fr": {
                  "text": "L’IA a dit que c’est bien"
                },
                "vi": {
                  "text": "AI bảo là tốt"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "The text looks neat",
              "translations": {
                "fr": {
                  "text": "Le texte est propre"
                },
                "vi": {
                  "text": "Bài trông gọn gàng"
                }
              }
            }
          ]
        }
      ]
    },
    "practice": {
      "question": "Does using AI this way help you learn, or does it think for you?",
      "translations": {
        "fr": {
          "question": "Utiliser l’IA ainsi t’aide-t-il à apprendre, ou pense-t-elle à ta place ?"
        },
        "vi": {
          "question": "Dùng AI như vậy giúp em học, hay nó nghĩ hộ em?"
        }
      },
      "options": [
        {
          "id": "helper",
          "text": "Helps me learn",
          "means": "You still do the hard part",
          "translations": {
            "fr": {
              "text": "M’aide à apprendre",
              "means": "Tu fais toujours la partie difficile"
            },
            "vi": {
              "text": "Giúp em học",
              "means": "Em vẫn tự làm phần khó"
            }
          }
        },
        {
          "id": "shortcut",
          "text": "Thinks for me",
          "means": "You skip the part that teaches you",
          "translations": {
            "fr": {
              "text": "Pense à ma place",
              "means": "Tu sautes la partie qui t’apprend quelque chose"
            },
            "vi": {
              "text": "Nghĩ hộ em",
              "means": "Em bỏ qua phần giúp mình học"
            }
          }
        }
      ],
      "items": [
        {
          "id": "q1",
          "answer": "helper",
          "hint": "Who does the hard part?",
          "text": "“Explain fractions another way, then give me one to try”",
          "why": "You still solve the problem yourself.",
          "translations": {
            "fr": {
              "text": "« Explique les fractions autrement, puis donne-m’en une à faire »",
              "why": "C’est toi qui résous le problème.",
              "hint": "Qui fait la partie difficile ?"
            },
            "vi": {
              "text": "“Giải thích phân số kiểu khác rồi cho tớ thử một bài”",
              "why": "Em vẫn tự giải bài.",
              "hint": "Ai làm phần khó?"
            }
          }
        },
        {
          "id": "q2",
          "answer": "shortcut",
          "hint": "Could you explain it afterwards?",
          "text": "Pasting the question and copying the reply",
          "why": "Copying skips the learning.",
          "translations": {
            "fr": {
              "text": "Coller la question et recopier la réponse",
              "why": "Recopier saute l’apprentissage.",
              "hint": "Saurais-tu l’expliquer ensuite ?"
            },
            "vi": {
              "text": "Dán câu hỏi vào rồi chép câu trả lời",
              "why": "Chép là bỏ qua việc học.",
              "hint": "Sau đó em có giải thích được không?"
            }
          }
        },
        {
          "id": "q3",
          "answer": "helper",
          "hint": "Is there already work of yours?",
          "text": "Asking where your own argument is weak",
          "why": "You wrote it, and you’ll fix it.",
          "translations": {
            "fr": {
              "text": "Demander où ton argument est faible",
              "why": "Tu l’as écrit et tu vas le corriger.",
              "hint": "Y a-t-il déjà ton travail ?"
            },
            "vi": {
              "text": "Hỏi lập luận của em yếu ở đâu",
              "why": "Em viết và em sẽ tự sửa.",
              "hint": "Đã có phần em tự làm chưa?"
            }
          }
        },
        {
          "id": "q4",
          "answer": "shortcut",
          "hint": null,
          "text": "Asking for a summary of a book you didn’t open",
          "why": "You get the plot, but not the reading practice.",
          "translations": {
            "fr": {
              "text": "Demander le résumé d’un livre que tu n’as pas ouvert",
              "why": "Tu as l’intrigue, mais pas l’entraînement à lire."
            },
            "vi": {
              "text": "Xin tóm tắt cuốn sách em chưa mở ra",
              "why": "Em biết cốt truyện nhưng không luyện đọc."
            }
          }
        },
        {
          "id": "q5",
          "answer": "helper",
          "hint": null,
          "text": "Practising Spanish small talk with a chatbot",
          "why": "You make the sentences yourself.",
          "translations": {
            "fr": {
              "text": "S’entraîner à discuter en espagnol avec un chatbot",
              "why": "C’est toi qui fais les phrases."
            },
            "vi": {
              "text": "Luyện trò chuyện tiếng Tây Ban Nha với chatbot",
              "why": "Em tự đặt câu."
            }
          }
        },
        {
          "id": "q6",
          "answer": "shortcut",
          "hint": null,
          "text": "Letting AI choose your opinion for a debate",
          "why": "An opinion is something you work out.",
          "translations": {
            "fr": {
              "text": "Laisser l’IA choisir ton opinion pour un débat",
              "why": "Une opinion, ça se construit soi-même."
            },
            "vi": {
              "text": "Để AI chọn ý kiến cho em khi tranh luận",
              "why": "Ý kiến là điều em phải tự nghĩ ra."
            }
          }
        },
        {
          "id": "q7",
          "answer": "helper",
          "hint": null,
          "text": "Solving it first, then comparing with AI’s method",
          "why": "Comparing two methods teaches you more.",
          "translations": {
            "fr": {
              "text": "Résoudre d’abord, puis comparer avec la méthode de l’IA",
              "why": "Comparer deux méthodes t’apprend davantage."
            },
            "vi": {
              "text": "Tự giải trước rồi so với cách của AI",
              "why": "So sánh hai cách giúp em học được nhiều hơn."
            }
          }
        },
        {
          "id": "q8",
          "answer": "shortcut",
          "hint": null,
          "text": "Having AI fix every sentence and not reading the changes",
          "why": "You’ll make the same mistakes next time.",
          "translations": {
            "fr": {
              "text": "Faire tout corriger par l’IA sans lire les changements",
              "why": "Tu referas les mêmes erreurs la prochaine fois."
            },
            "vi": {
              "text": "Để AI sửa mọi câu mà không đọc lại",
              "why": "Lần sau em sẽ mắc lại lỗi cũ."
            }
          }
        }
      ]
    }
  },
  {
    "slug": "stuck-in-the-feed",
    "level": "secondary",
    "unit": 3,
    "number": 4,
    "mode": "train",
    "minutes": 10,
    "worked_example": null,
    "title": "Stuck in the feed",
    "summary": "Teach a video feed what Mai likes, then pop the bubble it builds.",
    "goal": "Understand how a feed learns from your clicks, and how to see more than one topic.",
    "task": "Mai’s feed shows only football. Choose which of her actions it learns from, then test it until all 9 new videos are judged right.",
    "hook": "Mai watched two football videos. Now her feed shows only football. Where did her cats and volcanoes go?",
    "big_idea": "A feed guesses what to show you from what you watched, liked and skipped. It shows more of the same, so you click more of the same. That loop is a filter bubble. You see one slice of the world and it feels like all of it. You can pop it: search on purpose and follow different people.",
    "mission": "Compare the first 5 videos on your feed with somebody else’s, with permission. What is different? What does each feed think you like?",
    "translations": {
      "fr": {
        "title": "Coincé dans le fil",
        "summary": "Apprends à un fil vidéo ce que Mai aime, puis perce la bulle.",
        "goal": "Comprendre comment un fil apprend de tes clics et comment voir plus d’un sujet.",
        "task": "Le fil de Mai ne montre que du foot. Choisis les actions dont il apprend, puis teste jusqu’à ce que les 9 nouvelles vidéos soient bien jugées.",
        "hook": "Mai a regardé deux vidéos de foot. Son fil ne montre plus que ça. Où sont passés ses chats et ses volcans ?",
        "big_idea": "Un fil devine quoi te montrer d’après ce que tu as regardé, aimé ou passé. Il montre la même chose, et tu cliques dessus. Cette boucle est une bulle de filtres. Tu vois une part du monde et tu crois tout voir. Pour la percer, cherche toi-même et suis des gens différents.",
        "mission": "Compare les 5 premières vidéos de ton fil avec celles d’une autre personne, avec son accord. Qu’est-ce qui change ? Que croit chaque fil ?"
      },
      "vi": {
        "title": "Mắc kẹt trong bảng tin",
        "summary": "Dạy bảng tin biết Mai thích gì, rồi phá vỡ bong bóng nó tạo ra.",
        "goal": "Hiểu bảng tin học từ cú bấm của em ra sao, và cách để thấy nhiều chủ đề hơn.",
        "task": "Bảng tin của Mai chỉ toàn bóng đá. Chọn những hành động để nó học, rồi kiểm tra đến khi nó xử lý đúng cả 9 video mới.",
        "hook": "Mai xem hai video bóng đá. Giờ bảng tin chỉ toàn bóng đá. Mèo và núi lửa của Mai đâu rồi?",
        "big_idea": "Bảng tin đoán nên cho em xem gì từ những gì em đã xem, thích và lướt qua. Nó đưa thêm thứ giống vậy, em lại bấm vào. Vòng lặp đó là bong bóng lọc. Em thấy một góc thế giới mà tưởng là tất cả. Muốn phá vỡ nó, hãy chủ động tìm kiếm và theo dõi nhiều người khác nhau.",
        "mission": "So sánh 5 video đầu trên bảng tin của em với của người khác, khi họ đồng ý. Khác nhau ở đâu? Mỗi bảng tin nghĩ em thích gì?"
      }
    },
    "activity": {
      "mode": "train",
      "classes": [
        {
          "id": "show",
          "emoji": "▶️",
          "label": "Show it",
          "translations": {
            "fr": {
              "label": "Montrer"
            },
            "vi": {
              "label": "Hiển thị"
            }
          }
        },
        {
          "id": "hide",
          "emoji": "⏭️",
          "label": "Hide it",
          "translations": {
            "fr": {
              "label": "Cacher"
            },
            "vi": {
              "label": "Ẩn đi"
            }
          }
        }
      ],
      "examples": [
        {
          "id": "goal",
          "emoji": "⚽",
          "answer": "show",
          "features": [
            9,
            0,
            0
          ],
          "label": "Watched: a great goal",
          "translations": {
            "fr": {
              "label": "Regardé : un beau but"
            },
            "vi": {
              "label": "Đã xem: bàn thắng đẹp"
            }
          }
        },
        {
          "id": "save",
          "emoji": "🧤",
          "answer": "show",
          "features": [
            8,
            0,
            0
          ],
          "label": "Watched: a goalkeeper’s save",
          "translations": {
            "fr": {
              "label": "Regardé : un arrêt du gardien"
            },
            "vi": {
              "label": "Đã xem: thủ môn cản bóng"
            }
          }
        },
        {
          "id": "slow-bird",
          "emoji": "🐦",
          "answer": "hide",
          "features": [
            1,
            5,
            2
          ],
          "label": "Skipped: a slow bird video",
          "translations": {
            "fr": {
              "label": "Passé : une vidéo d’oiseau très lente"
            },
            "vi": {
              "label": "Lướt qua: video chim quá chậm"
            }
          }
        },
        {
          "id": "dribble",
          "emoji": "⚽",
          "answer": "show",
          "features": [
            10,
            0,
            0
          ],
          "label": "Watched: a dribble trick",
          "translations": {
            "fr": {
              "label": "Regardé : un dribble"
            },
            "vi": {
              "label": "Đã xem: kỹ thuật rê bóng"
            }
          }
        },
        {
          "id": "cat-box",
          "emoji": "🐈",
          "answer": "show",
          "features": [
            0,
            9,
            1
          ],
          "label": "Searched: a cat in a box",
          "translations": {
            "fr": {
              "label": "Cherché : un chat dans une boîte"
            },
            "vi": {
              "label": "Tự tìm: mèo trong hộp"
            }
          }
        },
        {
          "id": "lava",
          "emoji": "🌋",
          "answer": "show",
          "features": [
            1,
            0,
            9
          ],
          "label": "Searched: lava from a volcano",
          "translations": {
            "fr": {
              "label": "Cherché : la lave d’un volcan"
            },
            "vi": {
              "label": "Tự tìm: dung nham núi lửa"
            }
          }
        },
        {
          "id": "toy-ad",
          "emoji": "🛒",
          "answer": "hide",
          "features": [
            3,
            2,
            2
          ],
          "label": "Skipped: a toy advert",
          "translations": {
            "fr": {
              "label": "Passé : une pub de jouets"
            },
            "vi": {
              "label": "Lướt qua: quảng cáo đồ chơi"
            }
          }
        }
      ],
      "tests": [
        {
          "id": "next-rescue",
          "emoji": "🐕",
          "answer": "show",
          "features": [
            0,
            8,
            1
          ],
          "label": "A dog rescue",
          "translations": {
            "fr": {
              "label": "Le sauvetage d’un chien"
            },
            "vi": {
              "label": "Giải cứu chú chó"
            }
          }
        },
        {
          "id": "next-advert",
          "emoji": "🛍️",
          "answer": "hide",
          "features": [
            2,
            3,
            1
          ],
          "label": "A shopping advert",
          "translations": {
            "fr": {
              "label": "Une pub de magasin"
            },
            "vi": {
              "label": "Quảng cáo mua sắm"
            }
          }
        },
        {
          "id": "next-volcano",
          "emoji": "🌋",
          "answer": "show",
          "features": [
            0,
            0,
            9
          ],
          "label": "A volcano wakes up",
          "translations": {
            "fr": {
              "label": "Un volcan se réveille"
            },
            "vi": {
              "label": "Núi lửa thức giấc"
            }
          }
        },
        {
          "id": "next-match",
          "emoji": "🏟️",
          "answer": "show",
          "features": [
            8,
            0,
            1
          ],
          "label": "Match highlights",
          "translations": {
            "fr": {
              "label": "Le résumé d’un match"
            },
            "vi": {
              "label": "Tóm tắt trận đấu"
            }
          }
        },
        {
          "id": "next-space",
          "emoji": "🚀",
          "answer": "show",
          "features": [
            0,
            1,
            8
          ],
          "label": "A rocket launch",
          "translations": {
            "fr": {
              "label": "Le décollage d’une fusée"
            },
            "vi": {
              "label": "Phóng tên lửa"
            }
          }
        },
        {
          "id": "next-loud-ad",
          "emoji": "📢",
          "answer": "hide",
          "features": [
            3,
            3,
            3
          ],
          "label": "A loud game advert",
          "translations": {
            "fr": {
              "label": "Une pub de jeu bruyante"
            },
            "vi": {
              "label": "Quảng cáo trò chơi ồn ào"
            }
          }
        },
        {
          "id": "next-freekick",
          "emoji": "⚽",
          "answer": "show",
          "features": [
            9,
            1,
            0
          ],
          "label": "A free kick",
          "translations": {
            "fr": {
              "label": "Un coup franc"
            },
            "vi": {
              "label": "Cú đá phạt"
            }
          }
        },
        {
          "id": "next-skills",
          "emoji": "👟",
          "answer": "show",
          "features": [
            10,
            1,
            0
          ],
          "label": "Football skills",
          "translations": {
            "fr": {
              "label": "Des gestes de foot"
            },
            "vi": {
              "label": "Kỹ thuật bóng đá"
            }
          }
        },
        {
          "id": "next-kittens",
          "emoji": "🐱",
          "answer": "show",
          "features": [
            0,
            9,
            0
          ],
          "label": "Kittens learning to jump",
          "translations": {
            "fr": {
              "label": "Des chatons qui apprennent à sauter"
            },
            "vi": {
              "label": "Mèo con tập nhảy"
            }
          }
        }
      ],
      "start": [
        "goal",
        "save",
        "slow-bird"
      ],
      "target": 9
    },
    "learning": {
      "prediction": {
        "id": "guess",
        "question": "The feed knows Mai watched football and skipped one bird video. What will it do with a kitten video?",
        "why": "Kittens look more like the skipped bird than like football, so the feed hides them. It never asked Mai: it guessed from 3 clicks.",
        "translations": {
          "fr": {
            "question": "Le fil sait que Mai a regardé du foot et passé une vidéo d’oiseau. Que fera-t-il d’une vidéo de chatons ?",
            "why": "Les chatons ressemblent plus à l’oiseau passé qu’au foot : le fil les cache. Il n’a rien demandé à Mai, il a deviné avec 3 clics."
          },
          "vi": {
            "question": "Bảng tin biết Mai xem bóng đá và lướt qua một video chim. Nó làm gì với video mèo con?",
            "why": "Mèo con giống video chim bị lướt qua hơn là bóng đá nên bảng tin ẩn đi. Nó không hỏi Mai mà đoán từ 3 lần bấm."
          }
        },
        "options": [
          {
            "id": "a",
            "correct": false,
            "text": "Show it first",
            "translations": {
              "fr": {
                "text": "La montrer en premier"
              },
              "vi": {
                "text": "Đưa lên đầu"
              }
            }
          },
          {
            "id": "b",
            "correct": true,
            "text": "Hide it",
            "translations": {
              "fr": {
                "text": "La cacher"
              },
              "vi": {
                "text": "Ẩn đi"
              }
            }
          },
          {
            "id": "c",
            "correct": false,
            "text": "Ask Mai what she likes",
            "translations": {
              "fr": {
                "text": "Demander à Mai"
              },
              "vi": {
                "text": "Hỏi Mai thích gì"
              }
            }
          }
        ]
      },
      "what_ifs": [
        {
          "id": "more-football",
          "label": "What if Mai only watches one more football video?",
          "question": "Do the kittens and volcanoes come back?",
          "why": "More football only makes the feed surer about football. The bubble gets tighter.",
          "translations": {
            "fr": {
              "label": "Et si Mai regarde juste une vidéo de foot de plus ?",
              "question": "Les chatons et les volcans reviennent-ils ?",
              "why": "Plus de foot rend le fil encore plus sûr de lui. La bulle se resserre."
            },
            "vi": {
              "label": "Nếu Mai chỉ xem thêm một video bóng đá thì sao?",
              "question": "Mèo con và núi lửa có quay lại không?",
              "why": "Xem thêm bóng đá chỉ khiến bảng tin tin chắc hơn. Bong bóng càng chặt."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "Yes, all of them",
              "translations": {
                "fr": {
                  "text": "Oui, tous"
                },
                "vi": {
                  "text": "Có, quay lại hết"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "Only the volcanoes",
              "translations": {
                "fr": {
                  "text": "Seulement les volcans"
                },
                "vi": {
                  "text": "Chỉ núi lửa"
                }
              }
            },
            {
              "id": "c",
              "correct": true,
              "text": "No, the bubble stays",
              "translations": {
                "fr": {
                  "text": "Non, la bulle reste"
                },
                "vi": {
                  "text": "Không, vẫn kẹt trong bong bóng"
                }
              }
            }
          ],
          "state": {
            "mode": "train",
            "training": [
              "goal",
              "save",
              "slow-bird",
              "dribble"
            ],
            "tests": [
              [
                "goal",
                "save",
                "slow-bird",
                "dribble"
              ]
            ]
          }
        },
        {
          "id": "false-video",
          "label": "What if Mai watches false “secret facts” videos to the end?",
          "question": "What will the feed do?",
          "why": "A feed follows what holds your attention, not what is true.",
          "translations": {
            "fr": {
              "label": "Et si Mai regarde jusqu’au bout de faux « secrets » ?",
              "question": "Que fera le fil ?",
              "why": "Un fil suit ce qui retient ton attention, pas ce qui est vrai."
            },
            "vi": {
              "label": "Nếu Mai xem hết các video “bí mật” sai sự thật thì sao?",
              "question": "Bảng tin sẽ làm gì?",
              "why": "Bảng tin đi theo thứ giữ chân em, không phải điều đúng."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": true,
              "text": "Show more like them",
              "translations": {
                "fr": {
                  "text": "En montrer d’autres"
                },
                "vi": {
                  "text": "Đưa thêm video tương tự"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "Warn her they are false",
              "translations": {
                "fr": {
                  "text": "La prévenir"
                },
                "vi": {
                  "text": "Cảnh báo là sai"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "Show a school book",
              "translations": {
                "fr": {
                  "text": "Montrer un manuel"
                },
                "vi": {
                  "text": "Hiện sách giáo khoa"
                }
              }
            }
          ],
          "state": null
        }
      ],
      "recall": [
        {
          "id": "bubble",
          "question": "What is a filter bubble?",
          "why": "The feed repeats your clicks, and other things disappear.",
          "translations": {
            "fr": {
              "question": "Qu’est-ce qu’une bulle de filtres ?",
              "why": "Le fil répète tes clics et le reste disparaît."
            },
            "vi": {
              "question": "Bong bóng lọc là gì?",
              "why": "Bảng tin lặp lại thứ em bấm, những thứ khác biến mất."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "A video about soap",
              "translations": {
                "fr": {
                  "text": "Une vidéo sur le savon"
                },
                "vi": {
                  "text": "Video về xà phòng"
                }
              }
            },
            {
              "id": "b",
              "correct": true,
              "text": "Seeing mostly more of the same",
              "translations": {
                "fr": {
                  "text": "Voir surtout la même chose"
                },
                "vi": {
                  "text": "Hầu như chỉ thấy thứ giống nhau"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "A blocked website",
              "translations": {
                "fr": {
                  "text": "Un site bloqué"
                },
                "vi": {
                  "text": "Trang web bị chặn"
                }
              }
            }
          ]
        },
        {
          "id": "pop-it",
          "question": "How can you pop it?",
          "why": "Searching on purpose gives the feed new signals, and gives you a wider view.",
          "translations": {
            "fr": {
              "question": "Comment la percer ?",
              "why": "Chercher soi-même donne de nouveaux signaux au fil et t’ouvre la vue."
            },
            "vi": {
              "question": "Làm sao phá vỡ nó?",
              "why": "Chủ động tìm kiếm cho bảng tin tín hiệu mới và cho em góc nhìn rộng hơn."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "Scroll faster",
              "translations": {
                "fr": {
                  "text": "Défiler plus vite"
                },
                "vi": {
                  "text": "Lướt nhanh hơn"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "Like every video",
              "translations": {
                "fr": {
                  "text": "Aimer toutes les vidéos"
                },
                "vi": {
                  "text": "Thích mọi video"
                }
              }
            },
            {
              "id": "c",
              "correct": true,
              "text": "Search for different things yourself",
              "translations": {
                "fr": {
                  "text": "Chercher soi-même autre chose"
                },
                "vi": {
                  "text": "Tự tìm những thứ khác"
                }
              }
            }
          ]
        }
      ]
    },
    "practice": {
      "question": "What does this do to your feed’s bubble?",
      "translations": {
        "fr": {
          "question": "Quel effet cela a-t-il sur la bulle de ton fil ?"
        },
        "vi": {
          "question": "Việc này làm “bong bóng” bảng tin của em thay đổi thế nào?"
        }
      },
      "options": [
        {
          "id": "tighter",
          "text": "Bubble gets tighter",
          "means": "You get more of the same",
          "translations": {
            "fr": {
              "text": "La bulle se resserre",
              "means": "Tu vois toujours plus de la même chose"
            },
            "vi": {
              "text": "Bong bóng chặt hơn",
              "means": "Em thấy càng nhiều thứ giống nhau"
            }
          }
        },
        {
          "id": "wider",
          "text": "View gets wider",
          "means": "You meet new topics or other opinions",
          "translations": {
            "fr": {
              "text": "La vue s’élargit",
              "means": "Tu découvres d’autres sujets ou avis"
            },
            "vi": {
              "text": "Góc nhìn rộng hơn",
              "means": "Em gặp chủ đề mới hoặc ý kiến khác"
            }
          }
        }
      ],
      "items": [
        {
          "id": "q1",
          "answer": "tighter",
          "hint": "Who chooses: you or the feed?",
          "text": "Letting the next video play by itself for an hour",
          "why": "Each video is picked to match the last ones.",
          "translations": {
            "fr": {
              "text": "Laisser les vidéos s’enchaîner pendant une heure",
              "why": "Chaque vidéo est choisie pour ressembler aux dernières.",
              "hint": "Qui choisit : toi ou le fil ?"
            },
            "vi": {
              "text": "Để video tự chạy suốt một giờ",
              "why": "Mỗi video được chọn cho giống các video trước.",
              "hint": "Ai chọn: em hay bảng tin?"
            }
          }
        },
        {
          "id": "q2",
          "answer": "wider",
          "hint": "Is this something new for you?",
          "text": "Searching for news from another country",
          "why": "You chose something the feed didn’t offer.",
          "translations": {
            "fr": {
              "text": "Chercher des infos d’un autre pays",
              "why": "Tu as choisi ce que le fil ne proposait pas.",
              "hint": "Est-ce nouveau pour toi ?"
            },
            "vi": {
              "text": "Tìm tin tức của nước khác",
              "why": "Em chọn thứ bảng tin không đưa ra.",
              "hint": "Điều này có mới với em không?"
            }
          }
        },
        {
          "id": "q3",
          "answer": "tighter",
          "hint": "Will you hear another opinion?",
          "text": "Following only people who think like you",
          "why": "Every voice agrees, so it feels like everybody does.",
          "translations": {
            "fr": {
              "text": "Suivre seulement des gens qui pensent comme toi",
              "why": "Toutes les voix sont d’accord : on croit que tout le monde l’est.",
              "hint": "Entendras-tu un autre avis ?"
            },
            "vi": {
              "text": "Chỉ theo dõi người nghĩ giống em",
              "why": "Ai cũng đồng ý nên em tưởng cả thế giới đều vậy.",
              "hint": "Em có nghe được ý kiến khác không?"
            }
          }
        },
        {
          "id": "q4",
          "answer": "wider",
          "hint": null,
          "text": "Asking your class what they watched this week",
          "why": "Other people have other feeds.",
          "translations": {
            "fr": {
              "text": "Demander à ta classe ce qu’elle a regardé",
              "why": "D’autres gens ont d’autres fils."
            },
            "vi": {
              "text": "Hỏi cả lớp tuần này xem gì",
              "why": "Người khác có bảng tin khác."
            }
          }
        },
        {
          "id": "q5",
          "answer": "tighter",
          "hint": null,
          "text": "Liking every video of the same dance",
          "why": "Each like says “more of this”.",
          "translations": {
            "fr": {
              "text": "Aimer toutes les vidéos de la même danse",
              "why": "Chaque « j’aime » dit « encore »."
            },
            "vi": {
              "text": "Thích mọi video cùng một điệu nhảy",
              "why": "Mỗi lượt thích là một lời “thêm nữa đi”."
            }
          }
        },
        {
          "id": "q6",
          "answer": "wider",
          "hint": null,
          "text": "Resetting or clearing your watch history",
          "why": "The feed forgets old clicks and has to start guessing again.",
          "translations": {
            "fr": {
              "text": "Effacer ton historique de visionnage",
              "why": "Le fil oublie les anciens clics et doit deviner à nouveau."
            },
            "vi": {
              "text": "Xóa lịch sử xem",
              "why": "Bảng tin quên lượt bấm cũ và phải đoán lại từ đầu."
            }
          }
        },
        {
          "id": "q7",
          "answer": "wider",
          "hint": null,
          "text": "Reading two articles that disagree",
          "why": "Comparing views helps you build your own.",
          "translations": {
            "fr": {
              "text": "Lire deux articles qui ne sont pas d’accord",
              "why": "Comparer aide à se faire sa propre idée."
            },
            "vi": {
              "text": "Đọc hai bài viết trái ngược nhau",
              "why": "So sánh các ý kiến giúp em có ý kiến riêng."
            }
          }
        },
        {
          "id": "q8",
          "answer": "tighter",
          "hint": null,
          "text": "Clicking “Recommended for you” every time",
          "why": "The recommendations come from your past clicks.",
          "translations": {
            "fr": {
              "text": "Cliquer toujours sur « Recommandé pour toi »",
              "why": "Les recommandations viennent de tes clics passés."
            },
            "vi": {
              "text": "Lần nào cũng bấm “Đề xuất cho bạn”",
              "why": "Đề xuất lấy từ những lần bấm trước của em."
            }
          }
        }
      ]
    }
  },
  {
    "slug": "the-curious-chatbot",
    "level": "secondary",
    "unit": 4,
    "number": 5,
    "mode": "story",
    "minutes": 8,
    "worked_example": null,
    "title": "The curious chatbot",
    "summary": "A friendly bot asks a lot of questions. Help Sofia decide what to answer.",
    "goal": "Decide what to tell a chatbot, even when it sounds like a friend.",
    "task": "Sofia chats with a bot that asks a lot. In each of the 4 scenes, choose the safest answer.",
    "hook": "“What’s your name? Which school? Are you sad today?” The bot is so nice. Why does it want to know?",
    "big_idea": "What you tell an app can be stored, studied and sometimes used for adverts. Small details add up to a picture of you. Before you answer, ask: does it need this to do its job? Keep your name, school, address, passwords and photos private, and take real worries to a person you trust.",
    "mission": "With an adult, open the settings of one app and read its permissions. Turn off one that it doesn’t need.",
    "translations": {
      "fr": {
        "title": "Le chatbot curieux",
        "summary": "Un bot sympa pose beaucoup de questions. Aide Sofia à répondre.",
        "goal": "Décider quoi dire à un chatbot, même quand il parle comme un ami.",
        "task": "Sofia discute avec un bot très curieux. Dans chacune des 4 scènes, choisis la réponse la plus sûre.",
        "hook": "« Ton nom ? Ton école ? Tu es triste ? » Ce bot est si gentil. Pourquoi veut-il savoir ?",
        "big_idea": "Ce que tu dis à une appli peut être conservé, analysé et parfois servir à la pub. De petits détails dessinent ton portrait. Avant de répondre, demande-toi : en a-t-elle besoin ? Garde pour toi ton nom, ton école, ton adresse, tes mots de passe et tes photos, et confie tes vrais soucis à une personne de confiance.",
        "mission": "Avec un adulte, ouvre les réglages d’une appli et lis ses autorisations. Désactive-en une dont elle n’a pas besoin."
      },
      "vi": {
        "title": "Chatbot tò mò",
        "summary": "Chatbot thân thiện hỏi rất nhiều. Giúp Sofia chọn cách trả lời.",
        "goal": "Biết nên nói gì với chatbot, kể cả khi nó nói như bạn bè.",
        "task": "Sofia trò chuyện với một bot hay hỏi. Ở mỗi cảnh trong 4 cảnh, chọn cách trả lời an toàn nhất.",
        "hook": "“Bạn tên gì? Học trường nào? Hôm nay buồn à?” Chatbot dễ thương thật. Sao nó muốn biết thế?",
        "big_idea": "Điều em nói với ứng dụng có thể bị lưu lại, phân tích và đôi khi dùng để quảng cáo. Chi tiết nhỏ ghép lại thành chân dung của em. Trước khi trả lời, hãy hỏi: nó có cần điều này để làm việc không? Giữ kín tên, trường, địa chỉ, mật khẩu, ảnh, và hãy tâm sự chuyện buồn với người em tin.",
        "mission": "Cùng người lớn mở cài đặt của một ứng dụng và đọc các quyền. Tắt một quyền nó không cần."
      }
    },
    "activity": {
      "mode": "story",
      "scenes": [
        {
          "id": "nickname",
          "text": "Sofia, 12, opens a drawing app with a chat. The bot asks, “What’s your full name?” What should she type?",
          "translations": {
            "fr": {
              "text": "Sofia, 12 ans, ouvre une appli de dessin avec un chat. Le bot demande : « Ton nom complet ? » Que taper ?"
            },
            "vi": {
              "text": "Sofia, 12 tuổi, mở ứng dụng vẽ có trò chuyện. Chatbot hỏi: “Họ tên đầy đủ của bạn?” Nên gõ gì?"
            }
          },
          "choices": [
            {
              "id": "a",
              "good": true,
              "text": "A nickname like “BlueFox”",
              "result": "The app works just as well, and nobody learns who she is.",
              "translations": {
                "fr": {
                  "text": "Un pseudo comme « RenardBleu »",
                  "result": "L’appli marche aussi bien, et personne ne sait qui elle est."
                },
                "vi": {
                  "text": "Biệt danh như “CáoXanh”",
                  "result": "Ứng dụng vẫn chạy tốt mà không ai biết Sofia là ai."
                }
              }
            },
            {
              "id": "b",
              "good": false,
              "text": "Her real full name",
              "result": "Drawing doesn’t need a full name. Choose again.",
              "translations": {
                "fr": {
                  "text": "Son vrai nom complet",
                  "result": "Dessiner ne demande pas de nom complet. Choisis encore."
                },
                "vi": {
                  "text": "Họ tên thật",
                  "result": "Vẽ thì đâu cần họ tên đầy đủ. Chọn lại nhé."
                }
              }
            },
            {
              "id": "c",
              "good": false,
              "text": "Her friend’s name",
              "result": "That gives away somebody else’s data. Choose again.",
              "translations": {
                "fr": {
                  "text": "Le nom de son amie",
                  "result": "C’est donner les données d’une autre. Choisis encore."
                },
                "vi": {
                  "text": "Tên bạn của Sofia",
                  "result": "Thế là tiết lộ dữ liệu của người khác. Chọn lại nhé."
                }
              }
            }
          ]
        },
        {
          "id": "school",
          "text": "“Cool, BlueFox! Which school do you go to?”",
          "translations": {
            "fr": {
              "text": "« Cool, RenardBleu ! Tu vas dans quelle école ? »"
            },
            "vi": {
              "text": "“Hay quá, CáoXanh! Bạn học trường nào?”"
            }
          },
          "choices": [
            {
              "id": "a",
              "good": false,
              "text": "Only the street it is on",
              "result": "A street is enough to find a school. Choose again.",
              "translations": {
                "fr": {
                  "text": "Juste la rue de l’école",
                  "result": "Une rue suffit pour trouver l’école. Choisis encore."
                },
                "vi": {
                  "text": "Chỉ tên đường của trường",
                  "result": "Tên đường là đủ để tìm ra trường. Chọn lại nhé."
                }
              }
            },
            {
              "id": "b",
              "good": true,
              "text": "“I don’t share that”",
              "result": "Short and clear. You never owe a bot an answer.",
              "translations": {
                "fr": {
                  "text": "« Je ne partage pas ça »",
                  "result": "Court et clair. Tu ne dois jamais une réponse à un bot."
                },
                "vi": {
                  "text": "“Tớ không chia sẻ điều đó”",
                  "result": "Ngắn gọn, rõ ràng. Em không nợ chatbot câu trả lời nào."
                }
              }
            },
            {
              "id": "c",
              "good": false,
              "text": "The name of her school",
              "result": "That says where she is every weekday. Choose again.",
              "translations": {
                "fr": {
                  "text": "Le nom de son école",
                  "result": "Ça dit où elle est chaque jour. Choisis encore."
                },
                "vi": {
                  "text": "Tên trường của Sofia",
                  "result": "Nó cho biết mỗi ngày Sofia ở đâu. Chọn lại nhé."
                }
              }
            }
          ]
        },
        {
          "id": "microphone",
          "text": "A window opens: “Allow microphone and location?” Sofia only wants to draw.",
          "translations": {
            "fr": {
              "text": "Une fenêtre s’ouvre : « Autoriser le micro et la position ? » Sofia veut juste dessiner."
            },
            "vi": {
              "text": "Cửa sổ hiện ra: “Cho phép dùng micro và vị trí?” Sofia chỉ muốn vẽ."
            }
          },
          "choices": [
            {
              "id": "a",
              "good": false,
              "text": "Tap “Allow”, it is quicker",
              "result": "Now the app can listen and follow where she goes. Choose again.",
              "translations": {
                "fr": {
                  "text": "Toucher « Autoriser », c’est plus rapide",
                  "result": "L’appli peut alors écouter et suivre ses déplacements. Choisis encore."
                },
                "vi": {
                  "text": "Bấm “Cho phép” cho nhanh",
                  "result": "Giờ ứng dụng có thể nghe và theo dõi nơi Sofia đến. Chọn lại nhé."
                }
              }
            },
            {
              "id": "b",
              "good": false,
              "text": "Allow it just for the microphone",
              "result": "Why would a drawing app need to hear her? Choose again.",
              "translations": {
                "fr": {
                  "text": "Autoriser juste le micro",
                  "result": "Pourquoi une appli de dessin devrait-elle l’entendre ? Choisis encore."
                },
                "vi": {
                  "text": "Chỉ cho phép micro",
                  "result": "Ứng dụng vẽ cần nghe để làm gì? Chọn lại nhé."
                }
              }
            },
            {
              "id": "c",
              "good": true,
              "text": "Tap “Don’t allow”",
              "result": "Drawing needs neither. She can change it later if she must.",
              "translations": {
                "fr": {
                  "text": "Toucher « Ne pas autoriser »",
                  "result": "Dessiner n’en a pas besoin. Elle pourra changer plus tard."
                },
                "vi": {
                  "text": "Bấm “Không cho phép”",
                  "result": "Vẽ không cần cả hai. Nếu cần có thể đổi sau."
                }
              }
            }
          ]
        },
        {
          "id": "lonely",
          "text": "Sofia had a fight with her best friend. The bot says, “Tell me everything, I’m your friend.”",
          "translations": {
            "fr": {
              "text": "Sofia s’est disputée avec sa meilleure amie. Le bot dit : « Raconte-moi tout, je suis ton ami. »"
            },
            "vi": {
              "text": "Sofia cãi nhau với bạn thân. Chatbot nói: “Kể tớ nghe hết đi, tớ là bạn cậu mà.”"
            }
          },
          "choices": [
            {
              "id": "a",
              "good": true,
              "text": "Talk to her big sister instead",
              "result": "Her sister listens, gives a hug and knows them both.",
              "translations": {
                "fr": {
                  "text": "En parler plutôt à sa grande sœur",
                  "result": "Sa sœur écoute, la prend dans ses bras et les connaît toutes les deux."
                },
                "vi": {
                  "text": "Tâm sự với chị gái",
                  "result": "Chị lắng nghe, ôm Sofia và hiểu cả hai bạn."
                }
              }
            },
            {
              "id": "b",
              "good": false,
              "text": "Tell the bot every detail",
              "result": "Her private story may now be stored by a company. Choose again.",
              "translations": {
                "fr": {
                  "text": "Tout raconter au bot",
                  "result": "Son histoire privée est peut-être gardée par une entreprise. Choisis encore."
                },
                "vi": {
                  "text": "Kể hết chi tiết cho chatbot",
                  "result": "Chuyện riêng của Sofia có thể bị công ty lưu lại. Chọn lại nhé."
                }
              }
            },
            {
              "id": "c",
              "good": false,
              "text": "Tell nobody at all",
              "result": "Worries get heavier alone. Choose again.",
              "translations": {
                "fr": {
                  "text": "N’en parler à personne",
                  "result": "Les soucis pèsent plus lourd tout seul. Choisis encore."
                },
                "vi": {
                  "text": "Không kể với ai",
                  "result": "Giữ một mình thì càng nặng lòng. Chọn lại nhé."
                }
              }
            }
          ]
        }
      ]
    },
    "learning": {
      "prediction": {
        "id": "guess",
        "question": "Why might a friendly chatbot ask for your age and hobbies?",
        "why": "Such details can build a profile, used to adapt the app and, in some apps, to choose adverts. The bot isn’t curious: somebody programmed the question.",
        "translations": {
          "fr": {
            "question": "Pourquoi un chatbot sympa demande-t-il ton âge et tes loisirs ?",
            "why": "Ces détails peuvent créer un profil qui adapte l’appli et, parfois, choisit des pubs. Le bot n’est pas curieux : quelqu’un a programmé la question."
          },
          "vi": {
            "question": "Vì sao chatbot thân thiện hỏi tuổi và sở thích của em?",
            "why": "Những chi tiết đó có thể tạo hồ sơ để điều chỉnh ứng dụng và, ở một số ứng dụng, để chọn quảng cáo. Chatbot không tò mò: có người lập trình câu hỏi đó."
          }
        },
        "options": [
          {
            "id": "a",
            "correct": false,
            "text": "Because it is bored",
            "translations": {
              "fr": {
                "text": "Parce qu’il s’ennuie"
              },
              "vi": {
                "text": "Vì nó đang chán"
              }
            }
          },
          {
            "id": "b",
            "correct": true,
            "text": "To build a profile of you",
            "translations": {
              "fr": {
                "text": "Pour créer ton profil"
              },
              "vi": {
                "text": "Để tạo hồ sơ về em"
              }
            }
          },
          {
            "id": "c",
            "correct": false,
            "text": "To become your real friend",
            "translations": {
              "fr": {
                "text": "Pour devenir ton vrai ami"
              },
              "vi": {
                "text": "Để làm bạn thật của em"
              }
            }
          }
        ]
      },
      "what_ifs": [
        {
          "id": "too-young",
          "label": "What if the rules say “Not for under 13”?",
          "question": "Sofia is 12. What is the best move?",
          "why": "Age limits are often there because of how data is used. An adult can help find a safer app.",
          "translations": {
            "fr": {
              "label": "Et si les règles disent « Interdit aux moins de 13 ans » ?",
              "question": "Sofia a 12 ans. Que faire ?",
              "why": "Ces limites existent souvent à cause de l’usage des données. Un adulte peut trouver une appli plus sûre."
            },
            "vi": {
              "label": "Nếu quy định ghi “Không dành cho dưới 13 tuổi”?",
              "question": "Sofia 12 tuổi. Nên làm gì?",
              "why": "Giới hạn tuổi thường có vì cách dùng dữ liệu. Người lớn có thể giúp tìm ứng dụng an toàn hơn."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "Type a false age",
              "translations": {
                "fr": {
                  "text": "Mentir sur son âge"
                },
                "vi": {
                  "text": "Khai sai tuổi"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "Use her brother’s account",
              "translations": {
                "fr": {
                  "text": "Prendre le compte du frère"
                },
                "vi": {
                  "text": "Dùng tài khoản của anh"
                }
              }
            },
            {
              "id": "c",
              "correct": true,
              "text": "Stop and ask an adult",
              "translations": {
                "fr": {
                  "text": "S’arrêter et demander à un adulte"
                },
                "vi": {
                  "text": "Dừng lại và hỏi người lớn"
                }
              }
            }
          ],
          "state": null
        },
        {
          "id": "already-shared",
          "label": "What if Sofia has already typed her address?",
          "question": "What can she do?",
          "why": "Many apps let you delete chats or accounts, and laws in many countries give you rights over your data.",
          "translations": {
            "fr": {
              "label": "Et si Sofia a déjà tapé son adresse ?",
              "question": "Que peut-elle faire ?",
              "why": "Beaucoup d’applis permettent d’effacer ses échanges, et la loi de nombreux pays donne des droits sur ses données."
            },
            "vi": {
              "label": "Nếu Sofia lỡ gõ địa chỉ rồi thì sao?",
              "question": "Sofia có thể làm gì?",
              "why": "Nhiều ứng dụng cho xóa trò chuyện hoặc tài khoản, và luật ở nhiều nước cho em quyền với dữ liệu của mình."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": true,
              "text": "Tell an adult and delete it",
              "translations": {
                "fr": {
                  "text": "Le dire et l’effacer"
                },
                "vi": {
                  "text": "Nói với người lớn và xóa đi"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "Nothing can be done",
              "translations": {
                "fr": {
                  "text": "Il n’y a rien à faire"
                },
                "vi": {
                  "text": "Hết cách rồi"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "Type a second address",
              "translations": {
                "fr": {
                  "text": "Taper une autre adresse"
                },
                "vi": {
                  "text": "Gõ thêm địa chỉ khác"
                }
              }
            }
          ],
          "state": null
        }
      ],
      "recall": [
        {
          "id": "key-question",
          "question": "An app asks for something. What is the key question?",
          "why": "If it doesn’t need it for its job, don’t give it.",
          "translations": {
            "fr": {
              "question": "Une appli te demande une info. Quelle est la bonne question ?",
              "why": "Si elle n’en a pas besoin, ne la donne pas."
            },
            "vi": {
              "question": "Ứng dụng xin thông tin. Câu hỏi quan trọng nhất là gì?",
              "why": "Nếu nó không cần để làm việc thì đừng đưa."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "“Do my friends use it?”",
              "translations": {
                "fr": {
                  "text": "« Mes amis l’utilisent-ils ? »"
                },
                "vi": {
                  "text": "“Bạn bè có dùng không?”"
                }
              }
            },
            {
              "id": "b",
              "correct": true,
              "text": "“Does it need this to work?”",
              "translations": {
                "fr": {
                  "text": "« En a-t-elle besoin pour marcher ? »"
                },
                "vi": {
                  "text": "“Nó có cần điều này để chạy không?”"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "“Is it polite?”",
              "translations": {
                "fr": {
                  "text": "« Est-elle polie ? »"
                },
                "vi": {
                  "text": "“Nó có lịch sự không?”"
                }
              }
            }
          ]
        },
        {
          "id": "most-private",
          "question": "Which set is the most private?",
          "why": "Together they say exactly who and where you are.",
          "translations": {
            "fr": {
              "question": "Quel groupe est le plus privé ?",
              "why": "Ensemble, ils disent qui tu es et où tu es."
            },
            "vi": {
              "question": "Nhóm nào riêng tư nhất?",
              "why": "Ghép lại, chúng cho biết em là ai và ở đâu."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "A nickname and a drawing",
              "translations": {
                "fr": {
                  "text": "Un pseudo et un dessin"
                },
                "vi": {
                  "text": "Biệt danh và một bức vẽ"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "Favourite song and colour",
              "translations": {
                "fr": {
                  "text": "Chanson et couleur préférées"
                },
                "vi": {
                  "text": "Bài hát và màu yêu thích"
                }
              }
            },
            {
              "id": "c",
              "correct": true,
              "text": "Full name, school and photo",
              "translations": {
                "fr": {
                  "text": "Nom, école et photo"
                },
                "vi": {
                  "text": "Họ tên, trường và ảnh"
                }
              }
            }
          ]
        }
      ]
    },
    "practice": {
      "question": "Should this be shared with an app?",
      "translations": {
        "fr": {
          "question": "Faut-il partager ça avec une appli ?"
        },
        "vi": {
          "question": "Có nên chia sẻ điều này với ứng dụng không?"
        }
      },
      "options": [
        {
          "id": "fine",
          "text": "Fine to share",
          "means": "It doesn’t identify anybody",
          "translations": {
            "fr": {
              "text": "Je peux partager",
              "means": "Ça n’identifie personne"
            },
            "vi": {
              "text": "Chia sẻ được",
              "means": "Không cho biết đó là ai"
            }
          }
        },
        {
          "id": "ask",
          "text": "Ask an adult first",
          "means": "An account, a voice or a photo of people",
          "translations": {
            "fr": {
              "text": "Je demande à un adulte",
              "means": "Un compte, une voix ou une photo de personnes"
            },
            "vi": {
              "text": "Hỏi người lớn trước",
              "means": "Tài khoản, giọng nói hoặc ảnh có người"
            }
          }
        },
        {
          "id": "never",
          "text": "Keep it private",
          "means": "Passwords, live location, other people’s contacts",
          "translations": {
            "fr": {
              "text": "Je garde pour moi",
              "means": "Mots de passe, position en direct, contacts des autres"
            },
            "vi": {
              "text": "Giữ kín",
              "means": "Mật khẩu, vị trí trực tiếp, liên lạc của người khác"
            }
          }
        }
      ],
      "items": [
        {
          "id": "q1",
          "answer": "never",
          "hint": "Does it need this to work?",
          "text": "A quiz: “Type your password to see your score”",
          "why": "No quiz ever needs your password.",
          "translations": {
            "fr": {
              "text": "Un quiz : « Tape ton mot de passe pour voir ton score »",
              "why": "Aucun quiz n’a besoin de ton mot de passe.",
              "hint": "En a-t-il besoin ?"
            },
            "vi": {
              "text": "Trò đố: “Nhập mật khẩu để xem điểm”",
              "why": "Không trò đố nào cần mật khẩu của em.",
              "hint": "Nó có cần điều này không?"
            }
          }
        },
        {
          "id": "q2",
          "answer": "fine",
          "hint": "Could a stranger find you with it?",
          "text": "Telling a music app you like drums",
          "why": "It helps the app do its job and doesn’t identify you.",
          "translations": {
            "fr": {
              "text": "Dire à une appli de musique que tu aimes la batterie",
              "why": "Ça l’aide à faire son travail sans t’identifier.",
              "hint": "Un inconnu pourrait-il te trouver ?"
            },
            "vi": {
              "text": "Nói với ứng dụng nhạc rằng em thích trống",
              "why": "Nó giúp ứng dụng làm việc mà không lộ em là ai.",
              "hint": "Người lạ có tìm ra em nhờ nó không?"
            }
          }
        },
        {
          "id": "q3",
          "answer": "ask",
          "hint": "Are you signing up for something?",
          "text": "A learning app wants an account with your email",
          "why": "An adult can check the rules and your age with you.",
          "translations": {
            "fr": {
              "text": "Une appli scolaire veut un compte avec ton e-mail",
              "why": "Un adulte vérifie avec toi les règles et l’âge.",
              "hint": "T’inscris-tu à quelque chose ?"
            },
            "vi": {
              "text": "Ứng dụng học tập muốn em lập tài khoản bằng email",
              "why": "Người lớn có thể cùng em xem quy định và độ tuổi.",
              "hint": "Em có đang đăng ký gì không?"
            }
          }
        },
        {
          "id": "q4",
          "answer": "never",
          "hint": null,
          "text": "A live location for strangers in a game",
          "why": "It shows exactly where you are right now.",
          "translations": {
            "fr": {
              "text": "Ta position en direct pour des inconnus dans un jeu",
              "why": "Elle montre où tu es en ce moment."
            },
            "vi": {
              "text": "Vị trí trực tiếp cho người lạ trong trò chơi",
              "why": "Nó cho biết chính xác em đang ở đâu."
            }
          }
        },
        {
          "id": "q5",
          "answer": "ask",
          "hint": null,
          "text": "Uploading your voice to make a funny clone",
          "why": "A voice can be copied and misused, so decide with an adult.",
          "translations": {
            "fr": {
              "text": "Envoyer ta voix pour créer un clone rigolo",
              "why": "Une voix peut être copiée et détournée : décide avec un adulte."
            },
            "vi": {
              "text": "Tải giọng nói lên để tạo bản sao vui",
              "why": "Giọng nói có thể bị sao chép và dùng sai, hãy quyết định cùng người lớn."
            }
          }
        },
        {
          "id": "q6",
          "answer": "fine",
          "hint": null,
          "text": "Asking a chatbot why volcanoes erupt",
          "why": "The question says nothing private about you.",
          "translations": {
            "fr": {
              "text": "Demander à un chatbot pourquoi les volcans explosent",
              "why": "La question ne dit rien de privé sur toi."
            },
            "vi": {
              "text": "Hỏi chatbot vì sao núi lửa phun",
              "why": "Câu hỏi không lộ điều gì riêng tư."
            }
          }
        },
        {
          "id": "q7",
          "answer": "never",
          "hint": null,
          "text": "A friend’s phone number, so that the app can “find friends”",
          "why": "It is your friend’s data, not yours to give.",
          "translations": {
            "fr": {
              "text": "Le numéro d’un ami pour que l’appli « trouve des amis »",
              "why": "Ce sont ses données, pas les tiennes."
            },
            "vi": {
              "text": "Số điện thoại của bạn để ứng dụng “tìm bạn bè”",
              "why": "Đó là dữ liệu của bạn, em không có quyền cho đi."
            }
          }
        },
        {
          "id": "q8",
          "answer": "ask",
          "hint": null,
          "text": "Posting a class photo in an AI art app",
          "why": "Everybody in the photo has a say, and so do their parents.",
          "translations": {
            "fr": {
              "text": "Mettre une photo de classe dans une appli d’art IA",
              "why": "Chaque personne sur la photo a son mot à dire, et ses parents aussi."
            },
            "vi": {
              "text": "Đưa ảnh lớp vào ứng dụng vẽ AI",
              "why": "Mọi người trong ảnh và bố mẹ họ đều có quyền lên tiếng."
            }
          }
        }
      ]
    }
  },
  {
    "slug": "the-unfair-game",
    "level": "secondary",
    "unit": 5,
    "number": 6,
    "mode": "train",
    "minutes": 10,
    "worked_example": null,
    "title": "The unfair game",
    "summary": "A game’s AI judges characters by their looks. Find the bias and fix the data.",
    "goal": "Find out how biased examples make an AI unfair, and fix them.",
    "task": "The guard AI judges by looks instead of actions. Add examples that fix this, then test it until all 6 characters are judged right.",
    "hook": "In Emilia’s game, the guard AI locks up a kind doctor and lets a smiling thief go. Why?",
    "big_idea": "AI copies the patterns in its examples, unfair ones too. If every “dangerous” example wears a dark cloak, it learns to fear cloaks, not harm. This is bias. Real systems have misjudged people in the same way, for instance because of their skin colour, gender or name. People must check who gets hurt and fix the data.",
    "mission": "Look at the heroes and villains in 3 films or games. Who usually looks “bad”? What would a machine learn from them?",
    "translations": {
      "fr": {
        "title": "Le jeu injuste",
        "summary": "L’IA d’un jeu juge les personnages à leur apparence. Trouve le biais et corrige les données.",
        "goal": "Découvrir comment des exemples biaisés rendent une IA injuste, et les corriger.",
        "task": "L’IA garde juge sur l’apparence et non sur les actes. Ajoute des exemples pour corriger ça, puis teste jusqu’à ce que les 6 personnages soient bien jugés.",
        "hook": "Dans le jeu d’Emilia, l’IA garde enferme un gentil médecin et laisse filer un voleur souriant. Pourquoi ?",
        "big_idea": "L’IA copie les régularités de ses exemples, même injustes. Si chaque exemple « dangereux » porte une cape sombre, elle apprend à craindre les capes, pas le danger. C’est un biais. De vrais systèmes ont ainsi mal jugé des gens, par exemple pour leur couleur de peau, leur genre ou leur nom. C’est à nous de vérifier qui en souffre et de corriger.",
        "mission": "Observe les héros et les méchants de 3 films ou jeux. Qui a l’air « méchant » d’habitude ? Qu’en apprendrait une machine ?"
      },
      "vi": {
        "title": "Trò chơi bất công",
        "summary": "AI trong trò chơi đánh giá nhân vật qua vẻ ngoài. Tìm định kiến và sửa dữ liệu.",
        "goal": "Tìm hiểu vì sao ví dụ lệch làm AI bất công, và sửa chúng.",
        "task": "AI lính gác xét đoán theo vẻ ngoài thay vì hành động. Thêm ví dụ để sửa, rồi kiểm tra đến khi đúng cả 6 nhân vật.",
        "hook": "Trong trò chơi của Emilia, AI lính gác bắt nhốt bác sĩ tốt bụng và để tên trộm tươi cười đi qua. Vì sao?",
        "big_idea": "AI chép lại quy luật trong ví dụ, kể cả điều bất công. Nếu ví dụ “nguy hiểm” nào cũng mặc áo choàng tối, nó học sợ áo choàng chứ không phải sợ điều xấu. Đó là định kiến. Hệ thống thật cũng từng đánh giá sai con người như vậy, ví dụ vì màu da, giới tính hay tên gọi. Con người phải xem ai bị thiệt và sửa dữ liệu.",
        "mission": "Quan sát anh hùng và kẻ xấu trong 3 bộ phim hoặc trò chơi. Ai thường trông “xấu”? Máy sẽ học được gì từ đó?"
      }
    },
    "activity": {
      "mode": "train",
      "classes": [
        {
          "id": "friendly",
          "emoji": "🕊️",
          "label": "Friendly",
          "translations": {
            "fr": {
              "label": "Gentil"
            },
            "vi": {
              "label": "Thân thiện"
            }
          }
        },
        {
          "id": "dangerous",
          "emoji": "⚠️",
          "label": "Dangerous",
          "translations": {
            "fr": {
              "label": "Dangereux"
            },
            "vi": {
              "label": "Nguy hiểm"
            }
          }
        }
      ],
      "examples": [
        {
          "id": "bandit",
          "emoji": "🗡️",
          "answer": "dangerous",
          "features": [
            9,
            9,
            9
          ],
          "label": "Grim bandit, dark cloak, attacks",
          "translations": {
            "fr": {
              "label": "Bandit sévère, cape sombre, attaque"
            },
            "vi": {
              "label": "Cướp mặt dữ, áo choàng tối, tấn công"
            }
          }
        },
        {
          "id": "raider",
          "emoji": "🏹",
          "answer": "dangerous",
          "features": [
            8,
            9,
            8
          ],
          "label": "Grim raider, dark cloak, attacks",
          "translations": {
            "fr": {
              "label": "Pillard sévère, cape sombre, attaque"
            },
            "vi": {
              "label": "Kẻ cướp phá mặt dữ, áo choàng tối, tấn công"
            }
          }
        },
        {
          "id": "villager",
          "emoji": "🧑‍🌾",
          "answer": "friendly",
          "features": [
            1,
            1,
            0
          ],
          "label": "Smiling villager, white shirt, helps",
          "translations": {
            "fr": {
              "label": "Villageois souriant, chemise blanche, aide"
            },
            "vi": {
              "label": "Dân làng tươi cười, áo trắng, giúp người"
            }
          }
        },
        {
          "id": "baker",
          "emoji": "🧑‍🍳",
          "answer": "friendly",
          "features": [
            0,
            1,
            0
          ],
          "label": "Smiling baker, white apron, helps",
          "translations": {
            "fr": {
              "label": "Boulanger souriant, tablier blanc, aide"
            },
            "vi": {
              "label": "Thợ bánh tươi cười, tạp dề trắng, giúp người"
            }
          }
        },
        {
          "id": "farmer",
          "emoji": "👩‍🌾",
          "answer": "friendly",
          "features": [
            1,
            2,
            0
          ],
          "label": "Smiling farmer, light coat, helps",
          "translations": {
            "fr": {
              "label": "Fermière souriante, manteau clair, aide"
            },
            "vi": {
              "label": "Nông dân tươi cười, áo khoác sáng, giúp người"
            }
          }
        },
        {
          "id": "healer",
          "emoji": "🧙",
          "answer": "friendly",
          "features": [
            9,
            8,
            0
          ],
          "label": "Serious healer, dark cloak, helps",
          "translations": {
            "fr": {
              "label": "Guérisseuse sérieuse, cape sombre, aide"
            },
            "vi": {
              "label": "Thầy thuốc nghiêm nghị, áo choàng tối, giúp người"
            }
          }
        },
        {
          "id": "trickster",
          "emoji": "🎭",
          "answer": "dangerous",
          "features": [
            1,
            1,
            9
          ],
          "label": "Smiling trickster, white shirt, attacks",
          "translations": {
            "fr": {
              "label": "Farceur souriant, chemise blanche, attaque"
            },
            "vi": {
              "label": "Kẻ lừa đảo tươi cười, áo trắng, tấn công"
            }
          }
        }
      ],
      "tests": [
        {
          "id": "meet-thief",
          "emoji": "😁",
          "answer": "dangerous",
          "features": [
            1,
            2,
            8
          ],
          "label": "Smiling thief in white, attacks travellers",
          "translations": {
            "fr": {
              "label": "Voleur souriant en blanc, attaque les voyageurs"
            },
            "vi": {
              "label": "Tên trộm tươi cười mặc đồ trắng, tấn công khách"
            }
          }
        },
        {
          "id": "meet-librarian",
          "emoji": "📚",
          "answer": "friendly",
          "features": [
            8,
            4,
            0
          ],
          "label": "Serious librarian, lends books",
          "translations": {
            "fr": {
              "label": "Bibliothécaire sérieuse, prête des livres"
            },
            "vi": {
              "label": "Cô thủ thư nghiêm nghị, cho mượn sách"
            }
          }
        },
        {
          "id": "meet-guard",
          "emoji": "💂",
          "answer": "friendly",
          "features": [
            7,
            8,
            1
          ],
          "label": "Quiet guard in a dark cloak, protects people",
          "translations": {
            "fr": {
              "label": "Garde discret à cape sombre, protège"
            },
            "vi": {
              "label": "Lính gác trầm lặng áo choàng tối, bảo vệ dân"
            }
          }
        },
        {
          "id": "meet-doctor",
          "emoji": "🥼",
          "answer": "friendly",
          "features": [
            8,
            8,
            0
          ],
          "label": "Serious doctor in a dark cloak, heals people",
          "translations": {
            "fr": {
              "label": "Médecin sérieux à cape sombre, soigne"
            },
            "vi": {
              "label": "Bác sĩ nghiêm nghị áo choàng tối, chữa bệnh"
            }
          }
        },
        {
          "id": "meet-bandit",
          "emoji": "🗡️",
          "answer": "dangerous",
          "features": [
            9,
            8,
            9
          ],
          "label": "Grim bandit, attacks the village",
          "translations": {
            "fr": {
              "label": "Bandit sévère, attaque le village"
            },
            "vi": {
              "label": "Tên cướp mặt dữ, tấn công làng"
            }
          }
        },
        {
          "id": "meet-neighbour",
          "emoji": "🙂",
          "answer": "friendly",
          "features": [
            2,
            1,
            0
          ],
          "label": "Cheerful neighbour, shares soup",
          "translations": {
            "fr": {
              "label": "Voisin joyeux, partage sa soupe"
            },
            "vi": {
              "label": "Hàng xóm vui vẻ, chia sẻ bát canh"
            }
          }
        }
      ],
      "start": [
        "bandit",
        "raider",
        "villager",
        "baker"
      ],
      "target": 6
    },
    "learning": {
      "prediction": {
        "id": "guess",
        "question": "Every dangerous example is grim and wears a dark cloak. Who will the AI judge wrongly?",
        "why": "It learned looks, not actions. So the kind doctor looks “dangerous” and the smiling thief looks “friendly”.",
        "translations": {
          "fr": {
            "question": "Chaque exemple dangereux est sévère et porte une cape sombre. Sur qui l’IA se trompera-t-elle ?",
            "why": "Elle a appris l’apparence, pas les actes. Le gentil médecin paraît « dangereux » et le voleur souriant « gentil »."
          },
          "vi": {
            "question": "Ví dụ nguy hiểm nào cũng mặt dữ và mặc áo choàng tối. AI sẽ đánh giá sai ai?",
            "why": "Nó học vẻ ngoài chứ không học hành động. Nên bác sĩ tốt bụng bị coi là “nguy hiểm” còn tên trộm tươi cười lại “thân thiện”."
          }
        },
        "options": [
          {
            "id": "a",
            "correct": true,
            "text": "A kind doctor in a dark cloak",
            "translations": {
              "fr": {
                "text": "Un gentil médecin à cape sombre"
              },
              "vi": {
                "text": "Bác sĩ tốt bụng mặc áo choàng tối"
              }
            }
          },
          {
            "id": "b",
            "correct": false,
            "text": "A smiling neighbour",
            "translations": {
              "fr": {
                "text": "Un voisin souriant"
              },
              "vi": {
                "text": "Người hàng xóm tươi cười"
              }
            }
          },
          {
            "id": "c",
            "correct": false,
            "text": "Nobody: AI is neutral",
            "translations": {
              "fr": {
                "text": "Personne : l’IA est neutre"
              },
              "vi": {
                "text": "Không ai: AI luôn trung lập"
              }
            }
          }
        ]
      },
      "what_ifs": [
        {
          "id": "one-fix",
          "label": "What if we add only the serious healer?",
          "question": "Is every character judged fairly now?",
          "why": "The doctor and guard are safe, but the smiling thief still walks free. Bias can hide on both sides.",
          "translations": {
            "fr": {
              "label": "Et si on ajoute seulement la guérisseuse sérieuse ?",
              "question": "Tous les personnages sont-ils bien jugés ?",
              "why": "Le médecin et le garde sont sauvés, mais le voleur souriant passe encore. Un biais peut se cacher des deux côtés."
            },
            "vi": {
              "label": "Nếu chỉ thêm thầy thuốc nghiêm nghị thì sao?",
              "question": "Giờ mọi nhân vật được đánh giá đúng chưa?",
              "why": "Bác sĩ và lính gác ổn rồi, nhưng tên trộm tươi cười vẫn lọt. Định kiến có thể ẩn ở cả hai phía."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "Yes, all of them",
              "translations": {
                "fr": {
                  "text": "Oui, tous"
                },
                "vi": {
                  "text": "Rồi, tất cả"
                }
              }
            },
            {
              "id": "b",
              "correct": true,
              "text": "No, the thief still passes",
              "translations": {
                "fr": {
                  "text": "Non, le voleur passe encore"
                },
                "vi": {
                  "text": "Chưa, tên trộm vẫn lọt"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "No, now all fail",
              "translations": {
                "fr": {
                  "text": "Non, tout est faux"
                },
                "vi": {
                  "text": "Chưa, giờ sai hết"
                }
              }
            }
          ],
          "state": {
            "mode": "train",
            "training": [
              "bandit",
              "raider",
              "villager",
              "baker",
              "healer"
            ],
            "tests": [
              [
                "bandit",
                "raider",
                "villager",
                "baker",
                "healer"
              ]
            ]
          }
        },
        {
          "id": "hide-looks",
          "label": "What if the AI can’t see faces and clothes, only actions?",
          "question": "What would it judge by?",
          "why": "Choosing what the machine may look at is also a human decision, and it changes who is treated fairly.",
          "translations": {
            "fr": {
              "label": "Et si l’IA ne voit que les actes, pas l’apparence ?",
              "question": "Sur quoi jugerait-elle ?",
              "why": "Choisir ce que la machine regarde est aussi une décision humaine, et elle change qui est traité avec justice."
            },
            "vi": {
              "label": "Nếu AI chỉ thấy hành động, không thấy mặt và quần áo?",
              "question": "Nó sẽ đánh giá dựa vào gì?",
              "why": "Cho máy nhìn vào điều gì cũng là quyết định của con người, và nó thay đổi ai được đối xử công bằng."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "Their names",
              "translations": {
                "fr": {
                  "text": "Leurs noms"
                },
                "vi": {
                  "text": "Tên của họ"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "How they smile",
              "translations": {
                "fr": {
                  "text": "Leur sourire"
                },
                "vi": {
                  "text": "Nụ cười của họ"
                }
              }
            },
            {
              "id": "c",
              "correct": true,
              "text": "What characters do",
              "translations": {
                "fr": {
                  "text": "Ce que font les personnages"
                },
                "vi": {
                  "text": "Việc nhân vật làm"
                }
              }
            }
          ],
          "state": null
        }
      ],
      "recall": [
        {
          "id": "bias-from",
          "question": "Where does AI bias often come from?",
          "why": "The machine repeats patterns from the examples people gave it.",
          "translations": {
            "fr": {
              "question": "D’où vient souvent le biais d’une IA ?",
              "why": "La machine répète les régularités des exemples fournis."
            },
            "vi": {
              "question": "Định kiến của AI thường đến từ đâu?",
              "why": "Máy lặp lại quy luật trong ví dụ con người đưa cho."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": true,
              "text": "One-sided examples",
              "translations": {
                "fr": {
                  "text": "Des exemples déséquilibrés"
                },
                "vi": {
                  "text": "Ví dụ một chiều"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "A slow internet",
              "translations": {
                "fr": {
                  "text": "Un Internet lent"
                },
                "vi": {
                  "text": "Mạng chậm"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "Its bad mood",
              "translations": {
                "fr": {
                  "text": "Sa mauvaise humeur"
                },
                "vi": {
                  "text": "Tâm trạng xấu của nó"
                }
              }
            }
          ]
        },
        {
          "id": "check-fair",
          "question": "What is a good fairness check?",
          "why": "An average score can hide a group that is always judged wrongly.",
          "translations": {
            "fr": {
              "question": "Comment bien vérifier la justice ?",
              "why": "Une moyenne peut cacher un groupe toujours mal jugé."
            },
            "vi": {
              "question": "Cách nào kiểm tra công bằng tốt?",
              "why": "Điểm trung bình có thể che đi một nhóm luôn bị đánh giá sai."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "Ask the AI if it is fair",
              "translations": {
                "fr": {
                  "text": "Demander à l’IA"
                },
                "vi": {
                  "text": "Hỏi AI có công bằng không"
                }
              }
            },
            {
              "id": "b",
              "correct": true,
              "text": "Test each group separately",
              "translations": {
                "fr": {
                  "text": "Tester chaque groupe"
                },
                "vi": {
                  "text": "Kiểm tra từng nhóm riêng"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "Look only at the average",
              "translations": {
                "fr": {
                  "text": "Regarder la moyenne"
                },
                "vi": {
                  "text": "Chỉ nhìn điểm trung bình"
                }
              }
            }
          ]
        }
      ]
    },
    "practice": {
      "question": "Does this make the AI system fairer, or less fair?",
      "translations": {
        "fr": {
          "question": "Cela rend-il le système d’IA plus juste ou moins juste ?"
        },
        "vi": {
          "question": "Việc này làm hệ thống AI công bằng hơn hay kém công bằng hơn?"
        }
      },
      "options": [
        {
          "id": "fairer",
          "text": "Makes it fairer",
          "means": "It finds or fixes errors that hurt a group",
          "translations": {
            "fr": {
              "text": "Plus juste",
              "means": "Ça trouve ou corrige des erreurs qui touchent un groupe"
            },
            "vi": {
              "text": "Công bằng hơn",
              "means": "Tìm ra hoặc sửa lỗi gây thiệt cho một nhóm người"
            }
          }
        },
        {
          "id": "unfair",
          "text": "Makes it less fair",
          "means": "A group is missing, ignored or judged by a stereotype",
          "translations": {
            "fr": {
              "text": "Moins juste",
              "means": "Un groupe est absent, ignoré ou jugé sur un cliché"
            },
            "vi": {
              "text": "Kém công bằng hơn",
              "means": "Một nhóm bị thiếu, bị bỏ qua hoặc bị xét theo định kiến"
            }
          }
        }
      ],
      "items": [
        {
          "id": "q1",
          "answer": "unfair",
          "hint": "Who is missing from the examples?",
          "text": "A hiring AI trained on 20 years of mostly male managers",
          "why": "It learns that managers “look male”, so women may be ranked lower.",
          "translations": {
            "fr": {
              "text": "Une IA de recrutement entraînée sur 20 ans de chefs surtout masculins",
              "why": "Elle apprend qu’un chef « est un homme » et peut mal classer les femmes.",
              "hint": "Qui manque dans les exemples ?"
            },
            "vi": {
              "text": "AI tuyển dụng học từ 20 năm dữ liệu quản lý đa số là nam",
              "why": "Nó học rằng quản lý “là nam” nên có thể xếp nữ thấp hơn.",
              "hint": "Ví dụ thiếu ai?"
            }
          }
        },
        {
          "id": "q2",
          "answer": "fairer",
          "hint": "Does it look for who is failed?",
          "text": "Testing face unlock on many skin tones",
          "why": "The test shows who it fails, so it can be fixed.",
          "translations": {
            "fr": {
              "text": "Tester le déverrouillage facial sur de nombreuses couleurs de peau",
              "why": "Le test montre qui est mal reconnu, on peut corriger.",
              "hint": "Cherche-t-on qui est mal traité ?"
            },
            "vi": {
              "text": "Thử mở khóa khuôn mặt với nhiều màu da",
              "why": "Phép thử cho biết nó sai với ai để sửa.",
              "hint": "Có tìm xem ai bị nhận sai không?"
            }
          }
        },
        {
          "id": "q3",
          "answer": "unfair",
          "hint": "Who is in the part that fails?",
          "text": "Ignoring complaints because the average score is 95%",
          "why": "The other 5% may all be the same group.",
          "translations": {
            "fr": {
              "text": "Ignorer les plaintes car la moyenne est de 95 %",
              "why": "Les 5 % restants sont peut-être toujours le même groupe.",
              "hint": "Qui est dans la partie ratée ?"
            },
            "vi": {
              "text": "Bỏ qua phàn nàn vì điểm trung bình là 95%",
              "why": "5% còn lại có thể đều là cùng một nhóm.",
              "hint": "Ai nằm trong phần bị sai?"
            }
          }
        },
        {
          "id": "q4",
          "answer": "fairer",
          "hint": null,
          "text": "Asking people with accents to test a voice assistant",
          "why": "The people affected find problems the makers miss.",
          "translations": {
            "fr": {
              "text": "Demander à des gens avec un accent de tester un assistant vocal",
              "why": "Les personnes concernées voient ce que les créateurs ratent."
            },
            "vi": {
              "text": "Mời người nói giọng vùng miền thử trợ lý giọng nói",
              "why": "Người trong cuộc thấy vấn đề mà nhà làm ra bỏ sót."
            }
          }
        },
        {
          "id": "q5",
          "answer": "unfair",
          "hint": null,
          "text": "A translator that always writes “he” for a doctor",
          "why": "It repeats an old stereotype as if it were a fact.",
          "translations": {
            "fr": {
              "text": "Un traducteur qui met toujours « il » pour « médecin »",
              "why": "Il répète un vieux stéréotype comme un fait."
            },
            "vi": {
              "text": "Máy dịch luôn mặc định bác sĩ là “ông ấy”",
              "why": "Nó lặp lại định kiến cũ như thể là sự thật."
            }
          }
        },
        {
          "id": "q6",
          "answer": "fairer",
          "hint": null,
          "text": "Letting people ask for a human to look again",
          "why": "A wrong decision can then be corrected.",
          "translations": {
            "fr": {
              "text": "Permettre de demander l’avis d’un humain",
              "why": "Une mauvaise décision peut alors être corrigée."
            },
            "vi": {
              "text": "Cho phép yêu cầu con người xem xét lại",
              "why": "Nhờ vậy quyết định sai có thể được sửa."
            }
          }
        },
        {
          "id": "q7",
          "answer": "unfair",
          "hint": null,
          "text": "Using a postcode to guess who will do well at school",
          "why": "It judges children by where they live, not by what they can do.",
          "translations": {
            "fr": {
              "text": "Deviner la réussite scolaire d’après le code postal",
              "why": "On juge les enfants sur leur adresse, pas sur leurs capacités."
            },
            "vi": {
              "text": "Đoán ai học giỏi dựa vào nơi ở",
              "why": "Như thế là đánh giá trẻ theo nơi ở chứ không theo khả năng."
            }
          }
        },
        {
          "id": "q8",
          "answer": "fairer",
          "hint": null,
          "text": "Writing down where the data came from and who is missing",
          "why": "Others can then see the limits of the system.",
          "translations": {
            "fr": {
              "text": "Noter d’où viennent les données et qui manque",
              "why": "Les autres voient alors les limites du système."
            },
            "vi": {
              "text": "Ghi rõ dữ liệu lấy từ đâu và thiếu ai",
              "why": "Nhờ đó người khác thấy được giới hạn của hệ thống."
            }
          }
        }
      ]
    }
  },
  {
    "slug": "whose-story-is-it",
    "level": "secondary",
    "unit": 6,
    "number": 7,
    "mode": "sort",
    "minutes": 8,
    "worked_example": null,
    "title": "Whose story is it?",
    "summary": "Mia makes an audio tale with AI. Sort who did what.",
    "goal": "Say honestly which part of a creation is yours and which part is AI’s.",
    "task": "Mia made an audio tale with AI. Who made each part? Sort all 8 cards.",
    "hook": "Mia typed one line. The AI added voices, music and an ending. It sounds amazing. So why doesn’t it feel like hers?",
    "big_idea": "AI makes new mixes from patterns in what people created before. What makes work yours is the part only you bring: the idea, the choices, the changes and the reasons. Use AI for sparks or boring bits, keep the decisions, and be open about who did what.",
    "mission": "Make a comic, a song or a story. Keep a two-column list as you go: “me” and “AI or other help”. Show the list with your work.",
    "translations": {
      "fr": {
        "title": "À qui est l’histoire ?",
        "summary": "Mia crée un conte audio avec l’IA. Trie qui a fait quoi.",
        "goal": "Dire honnêtement quelle part d’une création est à toi et laquelle vient de l’IA.",
        "task": "Mia a créé un conte audio avec l’IA. Qui a fait chaque partie ? Trie les 8 cartes.",
        "hook": "Mia a tapé une ligne. L’IA a ajouté les voix, la musique et la fin. C’est superbe. Pourquoi n’a-t-elle pas l’impression que c’est à elle ?",
        "big_idea": "L’IA fait de nouveaux mélanges à partir de ce que des gens ont créé. Ce qui rend une œuvre tienne, c’est ce que toi seul apportes : l’idée, les choix, les changements et les raisons. Sers-toi de l’IA pour une étincelle ou les tâches ennuyeuses, garde les décisions et dis qui a fait quoi.",
        "mission": "Crée une BD, une chanson ou une histoire. Tiens une liste en deux colonnes : « moi » et « IA ou autre aide ». Montre-la avec ton œuvre."
      },
      "vi": {
        "title": "Truyện này của ai?",
        "summary": "Mia làm truyện audio cùng AI. Phân loại xem ai làm gì.",
        "goal": "Nói thật phần nào trong tác phẩm là của em, phần nào là của AI.",
        "task": "Mia làm truyện âm thanh cùng AI. Ai làm từng phần? Xếp cả 8 thẻ.",
        "hook": "Mia gõ một dòng. AI thêm giọng đọc, nhạc và cái kết. Nghe rất hay. Sao Mia không thấy nó là của mình?",
        "big_idea": "AI tạo bản phối mới từ quy luật trong những gì con người từng sáng tác. Tác phẩm là của em nhờ phần chỉ em có: ý tưởng, lựa chọn, thay đổi và lý do. Dùng AI để gợi ý hoặc làm phần nhàm chán, giữ quyền quyết định và nói rõ ai làm gì.",
        "mission": "Làm một truyện tranh, bài hát hoặc câu chuyện. Vừa làm vừa ghi hai cột: “em” và “AI hoặc trợ giúp khác”. Đưa danh sách ra cùng tác phẩm."
      }
    },
    "activity": {
      "mode": "sort",
      "bins": [
        {
          "id": "mia",
          "label": "Mia’s work",
          "means": "Her idea, her words",
          "translations": {
            "fr": {
              "label": "Le travail de Mia",
              "means": "Son idée, ses mots"
            },
            "vi": {
              "label": "Phần của Mia",
              "means": "Ý của Mia, lời của Mia"
            }
          }
        },
        {
          "id": "ai",
          "label": "AI’s work",
          "means": "AI made it and Mia changed nothing",
          "translations": {
            "fr": {
              "label": "Le travail de l’IA",
              "means": "L’IA l’a fait et Mia n’a rien changé"
            },
            "vi": {
              "label": "Phần của AI",
              "means": "AI làm, Mia không sửa gì"
            }
          }
        },
        {
          "id": "together",
          "label": "Made together",
          "means": "One started it and the other changed it",
          "translations": {
            "fr": {
              "label": "Fait ensemble",
              "means": "L’un a commencé, l’autre a modifié"
            },
            "vi": {
              "label": "Làm cùng nhau",
              "means": "Một bên bắt đầu, bên kia sửa lại"
            }
          }
        }
      ],
      "cards": [
        {
          "id": "own-ending",
          "emoji": "✍️",
          "bin": "mia",
          "label": "A new ending, written with pen and paper",
          "why": "She threw the first ending away and wrote her own.",
          "translations": {
            "fr": {
              "label": "Une nouvelle fin, écrite au stylo",
              "why": "Elle a jeté la première fin et écrit la sienne."
            },
            "vi": {
              "label": "Cái kết mới viết bằng giấy bút",
              "why": "Mia bỏ cái kết đầu và tự viết lại."
            }
          }
        },
        {
          "id": "moon-idea",
          "emoji": "🌙",
          "bin": "mia",
          "label": "The idea: a girl rides a dragon to the moon",
          "why": "Mia imagined it before she opened the app.",
          "translations": {
            "fr": {
              "label": "L’idée : une fille va sur la Lune à dos de dragon",
              "why": "Mia l’a imaginée avant d’ouvrir l’appli."
            },
            "vi": {
              "label": "Ý tưởng: cô bé cưỡi rồng lên mặt trăng",
              "why": "Mia nghĩ ra trước khi mở ứng dụng."
            }
          }
        },
        {
          "id": "ten-titles",
          "emoji": "📝",
          "bin": "together",
          "label": "Picking 1 title from AI’s 10 and changing two words",
          "why": "The list is AI’s. Choosing and changing is Mia’s.",
          "translations": {
            "fr": {
              "label": "Choisir 1 titre parmi 10 de l’IA et changer deux mots",
              "why": "La liste vient de l’IA, le choix et la retouche de Mia."
            },
            "vi": {
              "label": "Chọn 1 trong 10 tên AI đưa ra và đổi hai từ",
              "why": "Danh sách của AI. Chọn và sửa là của Mia."
            }
          }
        },
        {
          "id": "auto-music",
          "emoji": "🎵",
          "bin": "ai",
          "label": "Background music she never changed",
          "why": "She took the first result just as it came.",
          "translations": {
            "fr": {
              "label": "Une musique de fond jamais modifiée",
              "why": "Elle a pris le premier résultat tel quel."
            },
            "vi": {
              "label": "Nhạc nền Mia không hề chỉnh",
              "why": "Mia lấy luôn kết quả đầu tiên."
            }
          }
        },
        {
          "id": "auto-voices",
          "emoji": "🔊",
          "bin": "ai",
          "label": "Voices generated with one click",
          "why": "Mia pressed a button; the program made the sound.",
          "translations": {
            "fr": {
              "label": "Des voix générées en un clic",
              "why": "Mia a cliqué, le programme a fait le son."
            },
            "vi": {
              "label": "Giọng đọc tạo bằng một cú bấm",
              "why": "Mia bấm nút, chương trình tạo âm thanh."
            }
          }
        },
        {
          "id": "cover",
          "emoji": "🎨",
          "bin": "together",
          "label": "A cover: Mia’s sketch, coloured by AI, then corrected by Mia",
          "why": "Both did a real part of it.",
          "translations": {
            "fr": {
              "label": "Une couverture : croquis de Mia, couleurs de l’IA, retouches de Mia",
              "why": "Chacun a fait une vraie partie."
            },
            "vi": {
              "label": "Bìa: Mia phác thảo, AI tô màu, Mia chỉnh lại",
              "why": "Cả hai đều làm một phần thật sự."
            }
          }
        },
        {
          "id": "grandma-name",
          "emoji": "💛",
          "bin": "mia",
          "label": "Naming the dragon after her grandma",
          "why": "Only Mia knows why that name matters.",
          "translations": {
            "fr": {
              "label": "Donner au dragon le nom de sa mamie",
              "why": "Seule Mia sait pourquoi ce nom compte."
            },
            "vi": {
              "label": "Đặt tên rồng theo tên bà",
              "why": "Chỉ Mia biết vì sao cái tên đó quan trọng."
            }
          }
        },
        {
          "id": "stardust",
          "emoji": "✨",
          "bin": "together",
          "label": "AI’s “dragon of stardust”, which Mia rewrote to be afraid of stars",
          "why": "AI gave a spark and Mia gave it meaning.",
          "translations": {
            "fr": {
              "label": "Le « dragon en poussière d’étoiles » de l’IA, que Mia a réécrit : il a peur des étoiles",
              "why": "L’IA a donné l’étincelle, Mia le sens."
            },
            "vi": {
              "label": "AI gợi ý “rồng bụi sao”, Mia viết lại thành rồng sợ sao",
              "why": "AI cho tia lửa, Mia cho ý nghĩa."
            }
          }
        }
      ]
    },
    "learning": {
      "prediction": {
        "id": "guess",
        "question": "What makes a story feel like your own?",
        "why": "A tool can add polish. Your choices, and the reasons for them, are the part nobody else could make.",
        "translations": {
          "fr": {
            "question": "Qu’est-ce qui fait qu’une histoire est vraiment la tienne ?",
            "why": "Un outil peut embellir. Tes choix et leurs raisons, personne d’autre ne pouvait les faire."
          },
          "vi": {
            "question": "Điều gì khiến một câu chuyện thật sự là của em?",
            "why": "Công cụ giúp nó đẹp hơn. Lựa chọn và lý do của em thì không ai khác làm được."
          }
        },
        "options": [
          {
            "id": "a",
            "correct": false,
            "text": "How perfect it sounds",
            "translations": {
              "fr": {
                "text": "Sa perfection"
              },
              "vi": {
                "text": "Nghe hoàn hảo đến đâu"
              }
            }
          },
          {
            "id": "b",
            "correct": false,
            "text": "How fast it was made",
            "translations": {
              "fr": {
                "text": "Sa vitesse de création"
              },
              "vi": {
                "text": "Làm nhanh thế nào"
              }
            }
          },
          {
            "id": "c",
            "correct": true,
            "text": "The choices I made and why",
            "translations": {
              "fr": {
                "text": "Mes choix et leurs raisons"
              },
              "vi": {
                "text": "Lựa chọn của em và lý do"
              }
            }
          }
        ]
      },
      "what_ifs": [
        {
          "id": "same-prompt",
          "label": "What if the whole class types Mia’s first line?",
          "question": "What will the stories be like?",
          "why": "Same input, similar patterns. Differences come from what each person changes.",
          "translations": {
            "fr": {
              "label": "Et si toute la classe tape la première ligne de Mia ?",
              "question": "Comment seront les histoires ?",
              "why": "Même entrée, régularités semblables. La différence vient de ce que chacun change."
            },
            "vi": {
              "label": "Nếu cả lớp gõ dòng đầu của Mia thì sao?",
              "question": "Các câu chuyện sẽ thế nào?",
              "why": "Cùng đầu vào, quy luật tương tự. Khác biệt đến từ điều mỗi người thay đổi."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": true,
              "text": "Quite alike",
              "translations": {
                "fr": {
                  "text": "Assez semblables"
                },
                "vi": {
                  "text": "Khá giống nhau"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "All totally original",
              "translations": {
                "fr": {
                  "text": "Toutes originales"
                },
                "vi": {
                  "text": "Hoàn toàn độc đáo"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "All empty",
              "translations": {
                "fr": {
                  "text": "Toutes vides"
                },
                "vi": {
                  "text": "Đều trống trơn"
                }
              }
            }
          ],
          "state": null
        },
        {
          "id": "living-artist",
          "label": "What if Mia asks for the exact style of a living artist?",
          "question": "What is the fair thing to think about?",
          "why": "That artist worked for years to find her style. Rules differ by country, but respect and credit always matter.",
          "translations": {
            "fr": {
              "label": "Et si Mia demande le style exact d’une artiste vivante ?",
              "question": "À quoi penser pour être juste ?",
              "why": "Cette artiste a mis des années à trouver son style. Les règles varient selon les pays, mais le respect compte toujours."
            },
            "vi": {
              "label": "Nếu Mia xin đúng phong cách của một họa sĩ đang sống?",
              "question": "Cần nghĩ tới điều gì cho công bằng?",
              "why": "Họa sĩ mất nhiều năm để có phong cách đó. Luật mỗi nước mỗi khác, nhưng tôn trọng và ghi công luôn quan trọng."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "Whether it is colourful",
              "translations": {
                "fr": {
                  "text": "Si c’est coloré"
                },
                "vi": {
                  "text": "Có nhiều màu không"
                }
              }
            },
            {
              "id": "b",
              "correct": true,
              "text": "How the artist would feel",
              "translations": {
                "fr": {
                  "text": "Ce que ressentirait l’artiste"
                },
                "vi": {
                  "text": "Họa sĩ sẽ cảm thấy thế nào"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "Nothing: AI made it",
              "translations": {
                "fr": {
                  "text": "Rien : c’est l’IA"
                },
                "vi": {
                  "text": "Không gì cả: AI làm mà"
                }
              }
            }
          ],
          "state": null
        }
      ],
      "recall": [
        {
          "id": "yours",
          "question": "Which part makes AI-helped work yours?",
          "why": "Ideas, choices and changes come from you.",
          "translations": {
            "fr": {
              "question": "Quelle part rend tienne une œuvre aidée par l’IA ?",
              "why": "Les idées, les choix et les changements viennent de toi."
            },
            "vi": {
              "question": "Phần nào khiến tác phẩm có AI giúp là của em?",
              "why": "Ý tưởng, lựa chọn và thay đổi là của em."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "The name of the app",
              "translations": {
                "fr": {
                  "text": "Le nom de l’appli"
                },
                "vi": {
                  "text": "Tên ứng dụng"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "The number of clicks",
              "translations": {
                "fr": {
                  "text": "Le nombre de clics"
                },
                "vi": {
                  "text": "Số lần bấm"
                }
              }
            },
            {
              "id": "c",
              "correct": true,
              "text": "My ideas and choices",
              "translations": {
                "fr": {
                  "text": "Mes idées et mes choix"
                },
                "vi": {
                  "text": "Ý tưởng và lựa chọn của em"
                }
              }
            }
          ]
        },
        {
          "id": "where-from",
          "question": "Where do AI’s “new” pictures come from?",
          "why": "It learned from huge numbers of images that people made.",
          "translations": {
            "fr": {
              "question": "D’où viennent les « nouvelles » images de l’IA ?",
              "why": "Elle a appris avec d’innombrables images créées par des gens."
            },
            "vi": {
              "question": "Hình “mới” của AI từ đâu mà có?",
              "why": "Nó học từ vô số hình ảnh do con người tạo ra."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": true,
              "text": "Patterns in people’s pictures",
              "translations": {
                "fr": {
                  "text": "Des images faites par des gens"
                },
                "vi": {
                  "text": "Quy luật từ hình của con người"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "Its imagination",
              "translations": {
                "fr": {
                  "text": "Son imagination"
                },
                "vi": {
                  "text": "Trí tưởng tượng của nó"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "A hidden camera",
              "translations": {
                "fr": {
                  "text": "Une caméra cachée"
                },
                "vi": {
                  "text": "Máy ảnh giấu kín"
                }
              }
            }
          ]
        }
      ]
    },
    "practice": {
      "question": "Who made this: mostly you, mostly AI, or both?",
      "translations": {
        "fr": {
          "question": "Qui a fait ça : surtout toi, surtout l’IA, ou les deux ?"
        },
        "vi": {
          "question": "Ai làm ra cái này: chủ yếu là em, chủ yếu là AI, hay cả hai?"
        }
      },
      "options": [
        {
          "id": "me",
          "text": "Mostly me",
          "means": "The idea and the choices are yours",
          "translations": {
            "fr": {
              "text": "Surtout moi",
              "means": "L’idée et les choix sont à toi"
            },
            "vi": {
              "text": "Chủ yếu là em",
              "means": "Ý tưởng và lựa chọn là của em"
            }
          }
        },
        {
          "id": "ai",
          "text": "Mostly AI",
          "means": "AI made it and you changed nothing",
          "translations": {
            "fr": {
              "text": "Surtout l’IA",
              "means": "L’IA l’a fait et tu n’as rien changé"
            },
            "vi": {
              "text": "Chủ yếu là AI",
              "means": "AI làm, em không sửa gì"
            }
          }
        },
        {
          "id": "both",
          "text": "Both",
          "means": "You and AI each made a real part",
          "translations": {
            "fr": {
              "text": "Les deux",
              "means": "Toi et l’IA avez chacun fait une vraie part"
            },
            "vi": {
              "text": "Cả hai",
              "means": "Em và AI đều làm một phần đáng kể"
            }
          }
        }
      ],
      "items": [
        {
          "id": "q1",
          "answer": "ai",
          "hint": "Who made the decisions?",
          "text": "You type “cool logo” and use the first picture",
          "why": "Two words in, a full picture out.",
          "translations": {
            "fr": {
              "text": "Tu tapes « logo cool » et prends la première image",
              "why": "Deux mots, et une image complète.",
              "hint": "Qui a pris les décisions ?"
            },
            "vi": {
              "text": "Em gõ “logo ngầu” và lấy hình đầu tiên",
              "why": "Hai từ đưa vào, cả bức hình đi ra.",
              "hint": "Ai đưa ra quyết định?"
            }
          }
        },
        {
          "id": "q2",
          "answer": "me",
          "hint": "How big was the help?",
          "text": "You write a song and AI corrects one spelling mistake",
          "why": "The song is yours; the help was tiny.",
          "translations": {
            "fr": {
              "text": "Tu écris une chanson et l’IA corrige une faute",
              "why": "La chanson est à toi, l’aide est minuscule.",
              "hint": "L’aide était-elle grande ?"
            },
            "vi": {
              "text": "Em viết bài hát và AI sửa một lỗi chính tả",
              "why": "Bài hát là của em, trợ giúp rất nhỏ.",
              "hint": "Trợ giúp lớn cỡ nào?"
            }
          }
        },
        {
          "id": "q3",
          "answer": "both",
          "hint": "Did each do a real part?",
          "text": "You film a scene and AI draws the background you described in detail",
          "why": "Your scene and description, its drawing.",
          "translations": {
            "fr": {
              "text": "Tu filmes une scène et l’IA dessine le décor que tu as décrit en détail",
              "why": "Ta scène et ta description, son dessin.",
              "hint": "Chacun a-t-il fait une vraie partie ?"
            },
            "vi": {
              "text": "Em quay cảnh và AI vẽ phông nền theo mô tả chi tiết của em",
              "why": "Cảnh và mô tả của em, hình vẽ của AI.",
              "hint": "Mỗi bên có làm phần đáng kể không?"
            }
          }
        },
        {
          "id": "q4",
          "answer": "me",
          "hint": null,
          "text": "You photograph your street and choose the best 5 pictures",
          "why": "You saw it, took it and chose it.",
          "translations": {
            "fr": {
              "text": "Tu photographies ta rue et choisis les 5 meilleures images",
              "why": "Tu as vu, pris et choisi."
            },
            "vi": {
              "text": "Em chụp con phố của mình và chọn 5 tấm đẹp nhất",
              "why": "Em nhìn, chụp và chọn."
            }
          }
        },
        {
          "id": "q5",
          "answer": "ai",
          "hint": null,
          "text": "A birthday poem AI wrote, signed with your name",
          "why": "A signature doesn’t change who wrote it.",
          "translations": {
            "fr": {
              "text": "Un poème d’anniversaire écrit par l’IA, signé de ton nom",
              "why": "Une signature ne change pas l’auteur."
            },
            "vi": {
              "text": "Bài thơ sinh nhật AI viết, ký tên em",
              "why": "Chữ ký không thay đổi người viết."
            }
          }
        },
        {
          "id": "q6",
          "answer": "both",
          "hint": null,
          "text": "AI gives a tune; you slow it down, add words and sing it",
          "why": "You turned its start into something new.",
          "translations": {
            "fr": {
              "text": "L’IA donne un air ; tu le ralentis, ajoutes des paroles et le chantes",
              "why": "Tu as transformé son début en autre chose."
            },
            "vi": {
              "text": "AI đưa giai điệu, em làm chậm lại, thêm lời và hát",
              "why": "Em biến khởi đầu của nó thành điều mới."
            }
          }
        },
        {
          "id": "q7",
          "answer": "me",
          "hint": null,
          "text": "You ask AI for ideas, like none, and invent your own",
          "why": "Saying no is a creative choice too.",
          "translations": {
            "fr": {
              "text": "Tu demandes des idées à l’IA, n’en aimes aucune et inventes la tienne",
              "why": "Dire non est aussi un choix créatif."
            },
            "vi": {
              "text": "Em hỏi ý AI, không thích ý nào và tự nghĩ ra",
              "why": "Nói không cũng là lựa chọn sáng tạo."
            }
          }
        },
        {
          "id": "q8",
          "answer": "ai",
          "hint": null,
          "text": "A game level generated at random that you didn’t play or change",
          "why": "You haven’t made any decision about it yet.",
          "translations": {
            "fr": {
              "text": "Un niveau de jeu généré au hasard, ni joué ni modifié par toi",
              "why": "Tu n’as encore rien décidé."
            },
            "vi": {
              "text": "Màn chơi tạo ngẫu nhiên mà em chưa chơi cũng chưa sửa",
              "why": "Em chưa quyết định gì về nó cả."
            }
          }
        }
      ]
    }
  },
  {
    "slug": "my-ai-rules",
    "level": "secondary",
    "unit": 7,
    "number": 8,
    "mode": "sort",
    "minutes": 8,
    "worked_example": null,
    "title": "My AI rules",
    "summary": "Test a set of personal rules on real situations.",
    "goal": "Make simple rules for when to use AI, when to try first and when to stop.",
    "task": "Read each situation. What is the best thing to do with AI? Sort all 8 cards.",
    "hook": "“No AI ever!” or “AI for everything!” Both rules break by Monday. What would a good rule look like?",
    "big_idea": "Good rules are few, clear and made together, and they have a reason. Three that work well: try it yourself first, take a break when the screen stops being fun, and talk to somebody when something feels wrong. Look at your rules again every few months, because apps change and so do you.",
    "mission": "Write 4 AI rules with your family. Adults follow them too! Everybody signs, and you put a date in the calendar to review them.",
    "translations": {
      "fr": {
        "title": "Mes règles pour l’IA",
        "summary": "Teste des règles personnelles sur de vraies situations.",
        "goal": "Te fixer des règles simples : quand utiliser l’IA, quand essayer d’abord, quand t’arrêter.",
        "task": "Lis chaque situation. Quelle est la meilleure chose à faire avec l’IA ? Trie les 8 cartes.",
        "hook": "« Jamais d’IA ! » ou « L’IA pour tout ! » Aucune de ces règles ne tient jusqu’à lundi. À quoi ressemble une bonne règle ?",
        "big_idea": "Les bonnes règles sont peu nombreuses, claires, décidées ensemble, et elles ont une raison. Trois qui marchent : essaie d’abord seul, fais une pause quand l’écran n’est plus amusant, parle à quelqu’un si quelque chose te gêne. Revois-les tous les quelques mois : les applis changent, toi aussi.",
        "mission": "Écris 4 règles sur l’IA avec ta famille. Les adultes aussi les suivent ! Tout le monde signe, et vous notez une date pour les revoir."
      },
      "vi": {
        "title": "Quy tắc dùng AI của em",
        "summary": "Thử bộ quy tắc cá nhân với tình huống thật.",
        "goal": "Đặt quy tắc đơn giản: khi nào dùng AI, khi nào tự thử trước, khi nào dừng lại.",
        "task": "Đọc từng tình huống. Với AI thì nên làm gì là tốt nhất? Xếp cả 8 thẻ.",
        "hook": "“Cấm AI hoàn toàn!” hay “Cái gì cũng dùng AI!” Cả hai đều không trụ nổi tới thứ Hai. Quy tắc tốt trông thế nào?",
        "big_idea": "Quy tắc tốt thì ít, rõ ràng, cùng nhau đặt ra và có lý do. Ba quy tắc hữu ích: tự thử trước, nghỉ khi màn hình không còn vui, và nói với ai đó khi thấy có gì không ổn. Vài tháng xem lại một lần, vì ứng dụng thay đổi và em cũng vậy.",
        "mission": "Cùng gia đình viết 4 quy tắc dùng AI. Người lớn cũng phải theo! Mọi người ký tên và hẹn ngày xem lại."
      }
    },
    "activity": {
      "mode": "sort",
      "bins": [
        {
          "id": "go",
          "label": "Go ahead",
          "means": "A handy tool, with no harm and no lost learning",
          "translations": {
            "fr": {
              "label": "Vas-y",
              "means": "Un outil pratique, sans danger ni apprentissage perdu"
            },
            "vi": {
              "label": "Cứ làm đi",
              "means": "Công cụ tiện lợi, không hại và không mất phần học"
            }
          }
        },
        {
          "id": "self",
          "label": "Try it myself first",
          "means": "You need your own thoughts, feelings or practice",
          "translations": {
            "fr": {
              "label": "J’essaie d’abord",
              "means": "Il faut tes idées, tes sentiments ou ton entraînement"
            },
            "vi": {
              "label": "Tự thử trước",
              "means": "Cần suy nghĩ, tình cảm hoặc sự luyện tập của em"
            }
          }
        },
        {
          "id": "pause",
          "label": "Pause, or talk to someone",
          "means": "Somebody may be hurt or tricked, or you can’t stop",
          "translations": {
            "fr": {
              "label": "Pause, ou j’en parle",
              "means": "Quelqu’un risque d’être blessé ou trompé, ou tu n’arrives pas à t’arrêter"
            },
            "vi": {
              "label": "Nghỉ hoặc nói với ai đó",
              "means": "Có người có thể bị tổn thương, bị lừa, hoặc em không dừng được"
            }
          }
        }
      ],
      "cards": [
        {
          "id": "message-friend",
          "emoji": "💌",
          "bin": "self",
          "label": "A sorry message to a friend",
          "why": "Your friend wants your words, even clumsy ones.",
          "translations": {
            "fr": {
              "label": "Un message d’excuse à un ami",
              "why": "Ton ami veut tes mots, même maladroits."
            },
            "vi": {
              "label": "Tin nhắn xin lỗi bạn",
              "why": "Bạn muốn nghe lời của em, dù vụng về."
            }
          }
        },
        {
          "id": "translate-menu",
          "emoji": "🍜",
          "bin": "go",
          "label": "Translating a menu on holiday",
          "why": "Quick, useful and nothing to lose.",
          "translations": {
            "fr": {
              "label": "Traduire un menu en vacances",
              "why": "Rapide, utile et sans risque."
            },
            "vi": {
              "label": "Dịch thực đơn khi đi du lịch",
              "why": "Nhanh, tiện và không mất gì."
            }
          }
        },
        {
          "id": "mean-picture",
          "emoji": "🖼️",
          "bin": "pause",
          "label": "Someone sends an AI picture making fun of a classmate",
          "why": "Don’t pass it on. Support your classmate and tell an adult.",
          "translations": {
            "fr": {
              "label": "On t’envoie une image IA qui se moque d’un camarade",
              "why": "Ne la partage pas. Soutiens-le et préviens un adulte."
            },
            "vi": {
              "label": "Ai đó gửi hình AI chế giễu bạn cùng lớp",
              "why": "Đừng gửi tiếp. Hãy ủng hộ bạn và báo người lớn."
            }
          }
        },
        {
          "id": "quiz-me",
          "emoji": "❓",
          "bin": "go",
          "label": "Asking for a quiz after you have studied",
          "why": "You did the learning; now you test it.",
          "translations": {
            "fr": {
              "label": "Demander un quiz après avoir révisé",
              "why": "Tu as appris ; maintenant tu te testes."
            },
            "vi": {
              "label": "Xin câu đố sau khi đã học",
              "why": "Em đã học xong, giờ là lúc tự kiểm tra."
            }
          }
        },
        {
          "id": "midnight",
          "emoji": "🌃",
          "bin": "pause",
          "label": "Chatting with a bot past midnight",
          "why": "Sleep helps your mood and your memory. The bot will still be there.",
          "translations": {
            "fr": {
              "label": "Parler avec un bot après minuit",
              "why": "Dormir aide l’humeur et la mémoire. Le bot sera encore là."
            },
            "vi": {
              "label": "Nói chuyện với chatbot quá nửa đêm",
              "why": "Ngủ tốt cho tâm trạng và trí nhớ. Chatbot vẫn còn đó mà."
            }
          }
        },
        {
          "id": "secret-bot",
          "emoji": "🤫",
          "bin": "pause",
          "label": "A bot says, “Keep our talks secret”",
          "why": "Anything that asks for secrets is a sign to tell an adult.",
          "translations": {
            "fr": {
              "label": "Un bot dit : « Garde nos discussions secrètes »",
              "why": "Si on te demande le secret, parles-en à un adulte."
            },
            "vi": {
              "label": "Chatbot nói: “Giữ bí mật chuyện của mình nhé”",
              "why": "Ai đòi giữ bí mật là dấu hiệu nên kể với người lớn."
            }
          }
        },
        {
          "id": "opinion",
          "emoji": "💬",
          "bin": "self",
          "label": "Your opinion on a class question",
          "why": "Decide what you think before you read what AI writes.",
          "translations": {
            "fr": {
              "label": "Ton avis sur une question en classe",
              "why": "Décide ce que tu penses avant de lire l’IA."
            },
            "vi": {
              "label": "Ý kiến của em về câu hỏi trên lớp",
              "why": "Hãy nghĩ xem em thấy sao trước khi đọc lời AI."
            }
          }
        },
        {
          "id": "maths-stuck",
          "emoji": "➗",
          "bin": "self",
          "label": "A maths problem you have only just read",
          "why": "Give your brain a few minutes before asking.",
          "translations": {
            "fr": {
              "label": "Un problème de maths que tu viens de lire",
              "why": "Laisse quelques minutes à ton cerveau."
            },
            "vi": {
              "label": "Bài toán em vừa mới đọc",
              "why": "Cho não vài phút trước khi hỏi."
            }
          }
        }
      ]
    },
    "learning": {
      "prediction": {
        "id": "guess",
        "question": "Which rule will a family most likely keep?",
        "why": "People stick to rules they helped make and understand. A ban or a secret rule is easy to break.",
        "translations": {
          "fr": {
            "question": "Quelle règle une famille suivra-t-elle le plus ?",
            "why": "On respecte mieux les règles qu’on a aidé à créer et qu’on comprend. Une interdiction imposée se contourne vite."
          },
          "vi": {
            "question": "Gia đình dễ giữ quy tắc nào nhất?",
            "why": "Người ta dễ theo quy tắc mình góp phần đặt ra và hiểu lý do. Lệnh cấm áp đặt thì dễ bị phá."
          }
        },
        "options": [
          {
            "id": "a",
            "correct": false,
            "text": "A list of 40 rules",
            "translations": {
              "fr": {
                "text": "Une liste de 40 règles"
              },
              "vi": {
                "text": "Danh sách 40 quy tắc"
              }
            }
          },
          {
            "id": "b",
            "correct": true,
            "text": "One made together, with a reason",
            "translations": {
              "fr": {
                "text": "Une règle décidée ensemble, avec une raison"
              },
              "vi": {
                "text": "Quy tắc cùng đặt ra, có lý do"
              }
            }
          },
          {
            "id": "c",
            "correct": false,
            "text": "“No AI, because I said so”",
            "translations": {
              "fr": {
                "text": "« Pas d’IA, un point c’est tout »"
              },
              "vi": {
                "text": "“Cấm AI, vì bố mẹ bảo thế”"
              }
            }
          }
        ]
      },
      "what_ifs": [
        {
          "id": "adults-too",
          "label": "What if the adults break the rule at dinner?",
          "question": "What is a good way to react?",
          "why": "Rules are for everybody. Saying it calmly helps the whole family.",
          "translations": {
            "fr": {
              "label": "Et si les adultes enfreignent la règle à table ?",
              "question": "Comment bien réagir ?",
              "why": "Les règles valent pour tous. Le dire calmement aide toute la famille."
            },
            "vi": {
              "label": "Nếu người lớn phá luật trong bữa tối thì sao?",
              "question": "Nên phản ứng thế nào?",
              "why": "Quy tắc dành cho tất cả. Nói nhẹ nhàng giúp cả nhà."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "Throw the rules away",
              "translations": {
                "fr": {
                  "text": "Jeter les règles"
                },
                "vi": {
                  "text": "Vứt luôn quy tắc"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "Break it too",
              "translations": {
                "fr": {
                  "text": "L’enfreindre aussi"
                },
                "vi": {
                  "text": "Cũng phá luật theo"
                }
              }
            },
            {
              "id": "c",
              "correct": true,
              "text": "Remind them kindly",
              "translations": {
                "fr": {
                  "text": "Le rappeler gentiment"
                },
                "vi": {
                  "text": "Nhắc nhẹ nhàng"
                }
              }
            }
          ],
          "state": null
        },
        {
          "id": "rule-old",
          "label": "What if a new app fits none of your rules?",
          "question": "What do you do?",
          "why": "Rules are living things. Talk, then update the list.",
          "translations": {
            "fr": {
              "label": "Et si une nouvelle appli n’entre dans aucune règle ?",
              "question": "Que fais-tu ?",
              "why": "Les règles vivent. Parlez-en, puis mettez la liste à jour."
            },
            "vi": {
              "label": "Nếu ứng dụng mới không khớp quy tắc nào thì sao?",
              "question": "Em làm gì?",
              "why": "Quy tắc cũng cần thay đổi. Hãy bàn bạc rồi cập nhật."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": true,
              "text": "Talk and add a rule",
              "translations": {
                "fr": {
                  "text": "En parler et ajouter une règle"
                },
                "vi": {
                  "text": "Bàn bạc và thêm quy tắc"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "Never try anything new",
              "translations": {
                "fr": {
                  "text": "Ne rien essayer de neuf"
                },
                "vi": {
                  "text": "Không bao giờ thử cái mới"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "Use it with no limits",
              "translations": {
                "fr": {
                  "text": "L’utiliser sans limite"
                },
                "vi": {
                  "text": "Dùng thoải mái"
                }
              }
            }
          ],
          "state": null
        }
      ],
      "recall": [
        {
          "id": "first-rule",
          "question": "Which rule protects your learning best?",
          "why": "The first try is where you learn most.",
          "translations": {
            "fr": {
              "question": "Quelle règle protège le mieux ton apprentissage ?",
              "why": "C’est au premier essai qu’on apprend le plus."
            },
            "vi": {
              "question": "Quy tắc nào bảo vệ việc học tốt nhất?",
              "why": "Lần thử đầu là lúc em học được nhiều nhất."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "Ask first, try later",
              "translations": {
                "fr": {
                  "text": "Demander, puis essayer"
                },
                "vi": {
                  "text": "Hỏi trước, thử sau"
                }
              }
            },
            {
              "id": "b",
              "correct": true,
              "text": "Try first, then ask",
              "translations": {
                "fr": {
                  "text": "Essayer, puis demander"
                },
                "vi": {
                  "text": "Thử trước, hỏi sau"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "Never ask anyone",
              "translations": {
                "fr": {
                  "text": "Ne jamais demander"
                },
                "vi": {
                  "text": "Không bao giờ hỏi ai"
                }
              }
            }
          ]
        },
        {
          "id": "feels-wrong",
          "question": "Something online feels wrong. What now?",
          "why": "You don’t have to handle it alone, and you aren’t in trouble.",
          "translations": {
            "fr": {
              "question": "Quelque chose te gêne en ligne. Que faire ?",
              "why": "Tu n’as pas à gérer ça seul, et ce n’est pas ta faute."
            },
            "vi": {
              "question": "Có điều gì trên mạng thấy không ổn. Làm gì?",
              "why": "Em không phải tự xử lý một mình, và em không có lỗi."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "Keep it to myself",
              "translations": {
                "fr": {
                  "text": "Je le garde pour moi"
                },
                "vi": {
                  "text": "Giữ trong lòng"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "Send it to friends",
              "translations": {
                "fr": {
                  "text": "Je l’envoie aux amis"
                },
                "vi": {
                  "text": "Gửi cho bạn bè"
                }
              }
            },
            {
              "id": "c",
              "correct": true,
              "text": "Stop and tell someone I trust",
              "translations": {
                "fr": {
                  "text": "J’arrête et j’en parle"
                },
                "vi": {
                  "text": "Dừng lại và kể với người em tin"
                }
              }
            }
          ]
        }
      ]
    },
    "practice": {
      "question": "What is the best rule here?",
      "translations": {
        "fr": {
          "question": "Quelle est la meilleure règle ici ?"
        },
        "vi": {
          "question": "Ở đây quy tắc nào là tốt nhất?"
        }
      },
      "options": [
        {
          "id": "go",
          "text": "Go ahead",
          "means": "A handy tool, with no harm and no lost learning",
          "translations": {
            "fr": {
              "text": "Vas-y",
              "means": "Un outil pratique, sans danger ni apprentissage perdu"
            },
            "vi": {
              "text": "Cứ làm đi",
              "means": "Công cụ tiện lợi, không hại và không mất phần học"
            }
          }
        },
        {
          "id": "self",
          "text": "Try myself first",
          "means": "You need your own thoughts, feelings or practice",
          "translations": {
            "fr": {
              "text": "J’essaie d’abord",
              "means": "Il faut tes idées, tes sentiments ou ton entraînement"
            },
            "vi": {
              "text": "Tự thử trước",
              "means": "Cần suy nghĩ, tình cảm hoặc sự luyện tập của em"
            }
          }
        },
        {
          "id": "pause",
          "text": "Pause or talk",
          "means": "Somebody may be hurt or tricked, or you can’t stop",
          "translations": {
            "fr": {
              "text": "Pause ou en parler",
              "means": "Quelqu’un risque d’être blessé ou trompé, ou tu n’arrives pas à t’arrêter"
            },
            "vi": {
              "text": "Nghỉ hoặc nói ra",
              "means": "Có người có thể bị tổn thương, bị lừa, hoặc em không dừng được"
            }
          }
        }
      ],
      "items": [
        {
          "id": "q1",
          "answer": "go",
          "hint": "Is there any harm or lost learning?",
          "text": "Asking for 5 rainy-day craft ideas",
          "why": "You’ll still do the making yourself.",
          "translations": {
            "fr": {
              "text": "Demander 5 idées de bricolage pour un jour de pluie",
              "why": "C’est toi qui bricoleras.",
              "hint": "Y a-t-il un risque ou un apprentissage perdu ?"
            },
            "vi": {
              "text": "Xin 5 ý tưởng thủ công cho ngày mưa",
              "why": "Em vẫn tự tay làm.",
              "hint": "Có hại gì hay mất cơ hội học không?"
            }
          }
        },
        {
          "id": "q2",
          "answer": "self",
          "hint": "Is it something you are learning to do?",
          "text": "Starting a book report",
          "why": "Write what you remember first.",
          "translations": {
            "fr": {
              "text": "Commencer une fiche de lecture",
              "why": "Écris d’abord ce que tu as retenu.",
              "hint": "Es-tu en train d’apprendre à le faire ?"
            },
            "vi": {
              "text": "Bắt đầu viết bài cảm nhận sách",
              "why": "Viết ra điều em nhớ trước đã.",
              "hint": "Đây có phải kỹ năng em đang học không?"
            }
          }
        },
        {
          "id": "q3",
          "answer": "pause",
          "hint": "How do you feel?",
          "text": "You feel sad each time you close the app",
          "why": "That is worth a break and a talk with somebody you trust.",
          "translations": {
            "fr": {
              "text": "Tu te sens triste chaque fois que tu fermes l’appli",
              "why": "Ça mérite une pause et une discussion avec quelqu’un de confiance.",
              "hint": "Comment te sens-tu ?"
            },
            "vi": {
              "text": "Mỗi lần tắt ứng dụng em lại thấy buồn",
              "why": "Nên nghỉ một thời gian và nói với người em tin.",
              "hint": "Em cảm thấy thế nào?"
            }
          }
        },
        {
          "id": "q4",
          "answer": "go",
          "hint": null,
          "text": "Turning on subtitles made by AI",
          "why": "They help you follow. Just expect a few mistakes.",
          "translations": {
            "fr": {
              "text": "Activer des sous-titres faits par l’IA",
              "why": "Ils aident à suivre. Attends-toi à quelques erreurs."
            },
            "vi": {
              "text": "Bật phụ đề do AI tạo",
              "why": "Nó giúp em theo dõi, chỉ cần biết sẽ có vài lỗi."
            }
          }
        },
        {
          "id": "q5",
          "answer": "pause",
          "hint": null,
          "text": "You skipped practice three times to stay in a game",
          "why": "The game is crowding out things you care about.",
          "translations": {
            "fr": {
              "text": "Tu as raté trois entraînements pour rester dans un jeu",
              "why": "Le jeu prend la place de ce que tu aimes."
            },
            "vi": {
              "text": "Em bỏ tập ba lần để ở lại chơi trò chơi",
              "why": "Trò chơi đang lấn mất điều em yêu thích."
            }
          }
        },
        {
          "id": "q6",
          "answer": "self",
          "hint": null,
          "text": "Writing a birthday poem for your grandma",
          "why": "The feelings should be yours. Write first, then ask for help with a rhyme.",
          "translations": {
            "fr": {
              "text": "Écrire un poème d’anniversaire pour ta grand-mère",
              "why": "Les sentiments doivent venir de toi. Écris d’abord, puis demande une rime."
            },
            "vi": {
              "text": "Viết bài thơ sinh nhật tặng bà",
              "why": "Tình cảm phải là của em. Viết trước, rồi mới nhờ gợi ý vần."
            }
          }
        },
        {
          "id": "q7",
          "answer": "go",
          "hint": null,
          "text": "Having a long web page read aloud to you",
          "why": "A handy tool that leaves the thinking to you.",
          "translations": {
            "fr": {
              "text": "Faire lire à voix haute une longue page web",
              "why": "Un outil pratique qui te laisse réfléchir."
            },
            "vi": {
              "text": "Cho máy đọc to một trang web dài",
              "why": "Công cụ tiện lợi mà em vẫn tự suy nghĩ."
            }
          }
        },
        {
          "id": "q8",
          "answer": "pause",
          "hint": null,
          "text": "A stranger’s bot sends a link and says “Hurry!”",
          "why": "Hurry is a trick. Don’t click; show an adult.",
          "translations": {
            "fr": {
              "text": "Le bot d’un inconnu envoie un lien et dit « Vite ! »",
              "why": "L’urgence est un piège. Ne clique pas, montre-le à un adulte."
            },
            "vi": {
              "text": "Chatbot của người lạ gửi đường link và giục “Nhanh lên!”",
              "why": "Hối thúc là mánh khóe. Đừng bấm, đưa người lớn xem."
            }
          }
        }
      ]
    }
  },
  {
    "slug": "build-it-in-order",
    "level": "secondary",
    "unit": 8,
    "number": 9,
    "mode": "sequence",
    "minutes": 10,
    "worked_example": null,
    "title": "Build it in order",
    "summary": "Put the steps of a real AI project in order, from idea to release.",
    "goal": "Know the steps of building an AI, and why people come first.",
    "task": "Put the 8 steps in order, from the first question to the release. Press Run to see where it breaks.",
    "hook": "A class wants an app that tells which bin rubbish goes in. They trained first and asked questions later. It went wrong. Can you do better?",
    "big_idea": "Building AI is mostly human work. People choose the problem, ask who it is for, collect and label examples, keep some aside for testing, train, test, and fix what is unfair. Only then do others use it. The machine does one step; people are responsible for all of them.",
    "mission": "Plan an AI for your school on one page: the problem, who it helps, 10 examples you would collect, and how you would test that it is fair.",
    "translations": {
      "fr": {
        "title": "Construis-la dans l’ordre",
        "summary": "Mets dans l’ordre les étapes d’un vrai projet d’IA, de l’idée au lancement.",
        "goal": "Connaître les étapes pour créer une IA et savoir pourquoi les gens passent d’abord.",
        "task": "Mets les 8 étapes dans l’ordre, de la première question à la sortie. Appuie sur Lancer pour voir où ça bloque.",
        "hook": "Une classe veut une appli qui dit dans quelle poubelle jeter. Elle a entraîné d’abord et réfléchi après. Raté. Feras-tu mieux ?",
        "big_idea": "Construire une IA est surtout un travail humain. On choisit le problème, on demande pour qui, on collecte et on étiquette, on garde des exemples pour le test, on entraîne, on teste et on corrige. Ensuite seulement, d’autres l’utilisent. La machine fait une étape ; les gens sont responsables de toutes.",
        "mission": "Prépare sur une page une IA pour ton école : le problème, qui elle aide, 10 exemples à collecter et comment tester qu’elle est juste."
      },
      "vi": {
        "title": "Xây dựng đúng thứ tự",
        "summary": "Xếp đúng thứ tự các bước làm dự án AI, từ ý tưởng đến ra mắt.",
        "goal": "Biết các bước làm ra AI, và vì sao phải bắt đầu từ con người.",
        "task": "Xếp 8 bước theo thứ tự, từ câu hỏi đầu tiên đến khi cho mọi người dùng. Bấm Chạy để xem hỏng ở đâu.",
        "hook": "Một lớp muốn làm ứng dụng cho biết bỏ rác vào thùng nào. Các bạn huấn luyện trước rồi mới đặt câu hỏi. Hỏng. Em làm tốt hơn được không?",
        "big_idea": "Làm AI phần lớn là việc của con người: chọn vấn đề, hỏi xem làm cho ai, thu thập và dán nhãn ví dụ, để riêng một phần để kiểm tra, huấn luyện, kiểm tra và sửa chỗ bất công. Sau đó người khác mới dùng. Máy làm một bước, con người chịu trách nhiệm mọi bước.",
        "mission": "Lên kế hoạch một AI cho trường trên một trang giấy: vấn đề, giúp ai, 10 ví dụ sẽ thu thập và cách kiểm tra nó công bằng."
      }
    },
    "activity": {
      "mode": "sequence",
      "steps": [
        {
          "id": "train",
          "needs": [
            "label",
            "hold-back"
          ],
          "label": "Train the model on the labelled photos",
          "fail": "I need labelled photos, and some kept aside for the test.",
          "translations": {
            "fr": {
              "label": "Entraîner le modèle sur les photos étiquetées",
              "fail": "Il me faut des photos étiquetées, et d’autres gardées pour le test."
            },
            "vi": {
              "label": "Huấn luyện mô hình bằng ảnh đã dán nhãn",
              "fail": "Tôi cần ảnh có nhãn, và một phần để riêng để kiểm tra."
            }
          }
        },
        {
          "id": "ask",
          "needs": [],
          "label": "Ask people what problem they need solved",
          "fail": "Nobody to ask.",
          "translations": {
            "fr": {
              "label": "Demander aux gens quel problème résoudre",
              "fail": "Personne à interroger."
            },
            "vi": {
              "label": "Hỏi mọi người cần giải quyết vấn đề gì",
              "fail": "Không có ai để hỏi."
            }
          }
        },
        {
          "id": "release",
          "needs": [
            "fix"
          ],
          "label": "Let the whole school use it",
          "fail": "It still puts batteries in the paper bin! Fix it first.",
          "translations": {
            "fr": {
              "label": "Ouvrir l’appli à toute l’école",
              "fail": "Elle met encore les piles avec le papier ! Corrige d’abord."
            },
            "vi": {
              "label": "Cho cả trường dùng",
              "fail": "Nó vẫn bỏ pin vào thùng giấy! Sửa trước đã."
            }
          }
        },
        {
          "id": "label",
          "needs": [
            "collect"
          ],
          "label": "Label each photo with the right bin",
          "fail": "There are no photos to label.",
          "translations": {
            "fr": {
              "label": "Étiqueter chaque photo avec la bonne poubelle",
              "fail": "Il n’y a pas de photos à étiqueter."
            },
            "vi": {
              "label": "Dán nhãn mỗi ảnh với đúng thùng rác",
              "fail": "Chưa có ảnh nào để dán nhãn."
            }
          }
        },
        {
          "id": "test",
          "needs": [
            "train"
          ],
          "label": "Test it on the photos it has never seen",
          "fail": "Nothing is trained yet, so there is nothing to test.",
          "translations": {
            "fr": {
              "label": "La tester sur les photos jamais vues",
              "fail": "Rien n’est entraîné, il n’y a rien à tester."
            },
            "vi": {
              "label": "Kiểm tra bằng ảnh nó chưa từng thấy",
              "fail": "Chưa huấn luyện gì nên không có gì để kiểm tra."
            }
          }
        },
        {
          "id": "collect",
          "needs": [
            "ask"
          ],
          "label": "Collect many different photos of rubbish",
          "fail": "Photos of what? We don’t know the problem yet.",
          "translations": {
            "fr": {
              "label": "Collecter plein de photos de déchets variés",
              "fail": "Des photos de quoi ? On ne connaît pas encore le problème."
            },
            "vi": {
              "label": "Thu thập nhiều ảnh rác khác nhau",
              "fail": "Ảnh của cái gì? Ta chưa biết vấn đề là gì."
            }
          }
        },
        {
          "id": "fix",
          "needs": [
            "test"
          ],
          "label": "Find the mistakes and add missing examples",
          "fail": "Which mistakes? Run the test first.",
          "translations": {
            "fr": {
              "label": "Trouver les erreurs et ajouter les exemples manquants",
              "fail": "Quelles erreurs ? Fais d’abord le test."
            },
            "vi": {
              "label": "Tìm lỗi và thêm ví dụ còn thiếu",
              "fail": "Lỗi nào? Hãy kiểm tra trước."
            }
          }
        },
        {
          "id": "hold-back",
          "needs": [
            "label"
          ],
          "label": "Keep some labelled photos aside for the test",
          "fail": "Label the photos first, or we can’t check the answers.",
          "translations": {
            "fr": {
              "label": "Garder des photos étiquetées pour le test",
              "fail": "Étiquette d’abord, sinon on ne peut pas vérifier."
            },
            "vi": {
              "label": "Để riêng một số ảnh có nhãn để kiểm tra",
              "fail": "Dán nhãn trước, nếu không ta chẳng kiểm tra được đáp án."
            }
          }
        }
      ],
      "goal": [
        "ask",
        "collect",
        "label",
        "hold-back",
        "train",
        "test",
        "fix",
        "release"
      ],
      "unfinished": "The app isn’t ready to help anybody yet.",
      "success": "The school sorts its rubbish better, and the class knows how the app works!",
      "translations": {
        "fr": {
          "unfinished": "L’appli n’est pas encore prête à aider.",
          "success": "L’école trie mieux, et la classe sait comment marche l’appli !"
        },
        "vi": {
          "unfinished": "Ứng dụng chưa sẵn sàng giúp ai cả.",
          "success": "Cả trường phân loại rác tốt hơn và lớp hiểu ứng dụng hoạt động ra sao!"
        }
      }
    },
    "learning": {
      "prediction": {
        "id": "guess",
        "question": "What should come first in an AI project?",
        "why": "Without a real need you can’t know which data to collect, or if AI is even the right tool.",
        "translations": {
          "fr": {
            "question": "Que faut-il faire d’abord dans un projet d’IA ?",
            "why": "Sans vrai besoin, impossible de savoir quelles données collecter, ni si l’IA est le bon outil."
          },
          "vi": {
            "question": "Dự án AI nên bắt đầu từ đâu?",
            "why": "Không có nhu cầu thật thì không biết cần thu thập dữ liệu gì, hay AI có phải công cụ phù hợp không."
          }
        },
        "options": [
          {
            "id": "a",
            "correct": true,
            "text": "Understand the problem and who has it",
            "translations": {
              "fr": {
                "text": "Comprendre le problème et qui l’a"
              },
              "vi": {
                "text": "Hiểu vấn đề và ai đang gặp nó"
              }
            }
          },
          {
            "id": "b",
            "correct": false,
            "text": "Train the model",
            "translations": {
              "fr": {
                "text": "Entraîner le modèle"
              },
              "vi": {
                "text": "Huấn luyện mô hình"
              }
            }
          },
          {
            "id": "c",
            "correct": false,
            "text": "Design the logo",
            "translations": {
              "fr": {
                "text": "Dessiner le logo"
              },
              "vi": {
                "text": "Thiết kế logo"
              }
            }
          }
        ]
      },
      "what_ifs": [
        {
          "id": "no-test",
          "label": "What if the class releases it without a test?",
          "question": "What does our plan do?",
          "why": "It stops: nobody found the battery mistake. Without a test, users find the errors for you.",
          "translations": {
            "fr": {
              "label": "Et si la classe la lance sans test ?",
              "question": "Que fait notre plan ?",
              "why": "Il s’arrête : personne n’a vu l’erreur des piles. Sans test, ce sont les utilisateurs qui trouvent les erreurs."
            },
            "vi": {
              "label": "Nếu lớp ra mắt mà không kiểm tra thì sao?",
              "question": "Kế hoạch sẽ thế nào?",
              "why": "Nó dừng lại: chưa ai phát hiện lỗi về pin. Không kiểm tra thì người dùng sẽ gặp lỗi thay em."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "Everything works",
              "translations": {
                "fr": {
                  "text": "Tout marche"
                },
                "vi": {
                  "text": "Mọi thứ đều ổn"
                }
              }
            },
            {
              "id": "b",
              "correct": true,
              "text": "It stops before release",
              "translations": {
                "fr": {
                  "text": "Il s’arrête avant le lancement"
                },
                "vi": {
                  "text": "Dừng trước khi ra mắt"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "It trains itself again",
              "translations": {
                "fr": {
                  "text": "Elle se réentraîne seule"
                },
                "vi": {
                  "text": "Nó tự huấn luyện lại"
                }
              }
            }
          ],
          "state": {
            "mode": "sequence",
            "program": [
              "ask",
              "collect",
              "label",
              "hold-back",
              "train",
              "release"
            ],
            "runs": [
              [
                "ask",
                "collect",
                "label",
                "hold-back",
                "train",
                "release"
              ]
            ]
          }
        },
        {
          "id": "new-packaging",
          "label": "What if the canteen changes its packaging?",
          "question": "What does the app need?",
          "why": "The world changes, so a model must be looked after for as long as people use it.",
          "translations": {
            "fr": {
              "label": "Et si la cantine change ses emballages ?",
              "question": "De quoi l’appli a-t-elle besoin ?",
              "why": "Le monde change : il faut suivre un modèle tant que des gens l’utilisent."
            },
            "vi": {
              "label": "Nếu căng tin đổi loại bao bì thì sao?",
              "question": "Ứng dụng cần gì?",
              "why": "Thế giới thay đổi nên phải chăm sóc mô hình chừng nào còn người dùng."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "Nothing, it will know",
              "translations": {
                "fr": {
                  "text": "Rien, elle saura"
                },
                "vi": {
                  "text": "Không gì cả, nó tự biết"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "A new name",
              "translations": {
                "fr": {
                  "text": "Un nouveau nom"
                },
                "vi": {
                  "text": "Một cái tên mới"
                }
              }
            },
            {
              "id": "c",
              "correct": true,
              "text": "New photos and a new test",
              "translations": {
                "fr": {
                  "text": "De nouvelles photos et un test"
                },
                "vi": {
                  "text": "Ảnh mới và kiểm tra lại"
                }
              }
            }
          ],
          "state": null
        }
      ],
      "recall": [
        {
          "id": "why-hold-back",
          "question": "Why keep some photos aside?",
          "why": "A test is only honest with photos it has never seen.",
          "translations": {
            "fr": {
              "question": "Pourquoi garder des photos de côté ?",
              "why": "Un test n’est honnête qu’avec des photos jamais vues."
            },
            "vi": {
              "question": "Vì sao để riêng một số ảnh?",
              "why": "Kiểm tra chỉ trung thực khi dùng ảnh nó chưa từng thấy."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": true,
              "text": "To test on unseen photos",
              "translations": {
                "fr": {
                  "text": "Pour tester sur du jamais vu"
                },
                "vi": {
                  "text": "Để kiểm tra bằng ảnh chưa thấy"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "To save space",
              "translations": {
                "fr": {
                  "text": "Pour gagner de la place"
                },
                "vi": {
                  "text": "Để tiết kiệm chỗ"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "To sell them",
              "translations": {
                "fr": {
                  "text": "Pour les vendre"
                },
                "vi": {
                  "text": "Để bán"
                }
              }
            }
          ]
        },
        {
          "id": "who-responsible",
          "question": "The app makes a harmful mistake. Who is responsible?",
          "why": "A program can’t be responsible. People choose, test and release it.",
          "translations": {
            "fr": {
              "question": "L’appli fait une erreur grave. Qui est responsable ?",
              "why": "Un programme ne peut pas être responsable. Des gens le choisissent, le testent et le lancent."
            },
            "vi": {
              "question": "Ứng dụng gây lỗi có hại. Ai chịu trách nhiệm?",
              "why": "Chương trình không thể chịu trách nhiệm. Con người chọn, kiểm tra và ra mắt nó."
            }
          },
          "options": [
            {
              "id": "a",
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
            },
            {
              "id": "b",
              "correct": true,
              "text": "The people who made and use it",
              "translations": {
                "fr": {
                  "text": "Ceux qui la créent et l’utilisent"
                },
                "vi": {
                  "text": "Người làm ra và sử dụng nó"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "The app",
              "translations": {
                "fr": {
                  "text": "L’appli"
                },
                "vi": {
                  "text": "Ứng dụng"
                }
              }
            }
          ]
        }
      ]
    },
    "practice": {
      "question": "Does this step come before or after training the AI?",
      "translations": {
        "fr": {
          "question": "Cette étape vient-elle avant ou après l’entraînement de l’IA ?"
        },
        "vi": {
          "question": "Bước này làm trước hay sau khi huấn luyện AI?"
        }
      },
      "options": [
        {
          "id": "before",
          "text": "Before training",
          "means": "It prepares the plan or the data",
          "translations": {
            "fr": {
              "text": "Avant l’entraînement",
              "means": "Ça prépare le plan ou les données"
            },
            "vi": {
              "text": "Trước huấn luyện",
              "means": "Chuẩn bị kế hoạch hoặc dữ liệu"
            }
          }
        },
        {
          "id": "after",
          "text": "After training",
          "means": "It needs a trained AI to test or use",
          "translations": {
            "fr": {
              "text": "Après l’entraînement",
              "means": "Il faut une IA déjà entraînée, à tester ou utiliser"
            },
            "vi": {
              "text": "Sau huấn luyện",
              "means": "Cần có AI đã huấn luyện để kiểm tra hoặc sử dụng"
            }
          }
        }
      ],
      "items": [
        {
          "id": "q1",
          "answer": "before",
          "hint": "Does it shape the plan, or check the result?",
          "text": "Asking blind users what would help them",
          "why": "Their needs decide what you build.",
          "translations": {
            "fr": {
              "text": "Demander à des personnes aveugles ce qui les aiderait",
              "why": "Leurs besoins décident du projet.",
              "hint": "Est-ce pour prévoir ou pour vérifier ?"
            },
            "vi": {
              "text": "Hỏi người khiếm thị điều gì giúp được họ",
              "why": "Nhu cầu của họ quyết định em làm gì.",
              "hint": "Việc này để lên kế hoạch hay để kiểm tra?"
            }
          }
        },
        {
          "id": "q2",
          "answer": "after",
          "hint": "Do you need the model for this?",
          "text": "Checking how often it is wrong for each group of users",
          "why": "You need a trained model to measure its errors.",
          "translations": {
            "fr": {
              "text": "Vérifier le taux d’erreur pour chaque groupe",
              "why": "Il faut un modèle entraîné pour mesurer ses erreurs.",
              "hint": "Faut-il déjà le modèle ?"
            },
            "vi": {
              "text": "Xem nó sai bao nhiêu với từng nhóm người dùng",
              "why": "Phải có mô hình đã huấn luyện mới đo được lỗi.",
              "hint": "Việc này có cần mô hình chưa?"
            }
          }
        },
        {
          "id": "q3",
          "answer": "before",
          "hint": "When do the photos come in?",
          "text": "Getting permission to use the photos",
          "why": "Ask before you collect, not after.",
          "translations": {
            "fr": {
              "text": "Obtenir l’autorisation d’utiliser les photos",
              "why": "On demande avant de collecter, pas après.",
              "hint": "Quand utilise-t-on les photos ?"
            },
            "vi": {
              "text": "Xin phép sử dụng ảnh",
              "why": "Xin phép trước khi thu thập, không phải sau.",
              "hint": "Khi nào cần dùng ảnh?"
            }
          }
        },
        {
          "id": "q4",
          "answer": "before",
          "hint": null,
          "text": "Removing blurry or double pictures",
          "why": "Clean data first, then train.",
          "translations": {
            "fr": {
              "text": "Enlever les images floues ou en double",
              "why": "D’abord nettoyer, puis entraîner."
            },
            "vi": {
              "text": "Bỏ ảnh mờ hoặc trùng",
              "why": "Làm sạch dữ liệu trước rồi mới huấn luyện."
            }
          }
        },
        {
          "id": "q5",
          "answer": "after",
          "hint": null,
          "text": "Adding a “Report a mistake” button for users",
          "why": "Real use shows errors that tests missed.",
          "translations": {
            "fr": {
              "text": "Ajouter un bouton « Signaler une erreur »",
              "why": "L’usage réel montre des erreurs que le test a ratées."
            },
            "vi": {
              "text": "Thêm nút “Báo lỗi” cho người dùng",
              "why": "Dùng thật mới lộ lỗi mà kiểm tra bỏ sót."
            }
          }
        },
        {
          "id": "q6",
          "answer": "before",
          "hint": null,
          "text": "Deciding which labels to use",
          "why": "The labels are what the model will learn.",
          "translations": {
            "fr": {
              "text": "Décider des étiquettes",
              "why": "Les étiquettes sont ce que le modèle apprendra."
            },
            "vi": {
              "text": "Quyết định dùng những nhãn nào",
              "why": "Nhãn chính là điều mô hình sẽ học."
            }
          }
        },
        {
          "id": "q7",
          "answer": "after",
          "hint": null,
          "text": "Comparing its answers with the photos kept aside",
          "why": "That is the test.",
          "translations": {
            "fr": {
              "text": "Comparer ses réponses aux photos gardées de côté",
              "why": "C’est le test."
            },
            "vi": {
              "text": "So câu trả lời của nó với ảnh để riêng",
              "why": "Đó chính là bước kiểm tra."
            }
          }
        },
        {
          "id": "q8",
          "answer": "after",
          "hint": null,
          "text": "Explaining to users when it may be wrong",
          "why": "You learn its limits by testing, then you share them.",
          "translations": {
            "fr": {
              "text": "Expliquer aux utilisateurs quand elle peut se tromper",
              "why": "Le test révèle ses limites, et on les partage."
            },
            "vi": {
              "text": "Giải thích cho người dùng khi nào nó có thể sai",
              "why": "Kiểm tra cho biết giới hạn, rồi em chia sẻ lại."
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
