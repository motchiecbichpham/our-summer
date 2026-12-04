-- The 9 AI Basics lessons (docs/specs/ai-basics.md): each lesson's text, its activity and its learning loop, in
-- English with FR and VI translations. Safe to run twice: every lesson is upserted by slug.

insert into ai_lesson (slug, number, title, summary, hook, big_idea, mode, minutes, activity, learning, translations, status)
select x->>'slug', (x->>'number')::smallint, x->>'title', x->>'summary', x->>'hook', x->>'big_idea', x->>'mode',
       (x->>'minutes')::smallint, x->'activity', x->'learning', x->'translations', 'published'
  from jsonb_array_elements($json$[
  {
    "slug": "is-it-ai",
    "number": 1,
    "title": "Is it AI or not?",
    "summary": "Sort everyday machines: which follow fixed rules, and which learned from examples?",
    "hook": "Your alarm clock and your video app both “decide” things. Only one of them is AI. Which one?",
    "big_idea": "A normal program follows rules that a person wrote, step by step. An AI program is different: it learns patterns from lots of examples, then uses them on things it has never seen.",
    "mode": "sort",
    "minutes": 8,
    "activity": {
      "mode": "sort",
      "bins": [
        {
          "id": "rules",
          "label": "Follows fixed rules",
          "translations": {
            "fr": {
              "label": "Suit des règles fixes"
            },
            "vi": {
              "label": "Làm theo quy tắc cố định"
            }
          }
        },
        {
          "id": "learned",
          "label": "Learned from examples",
          "translations": {
            "fr": {
              "label": "A appris avec des exemples"
            },
            "vi": {
              "label": "Học từ ví dụ"
            }
          }
        }
      ],
      "cards": [
        {
          "id": "calculator",
          "emoji": "🧮",
          "bin": "rules",
          "label": "A calculator adding 2 + 2",
          "why": "A calculator follows steps a person wrote. It gives the same answer every time and never learns.",
          "translations": {
            "fr": {
              "label": "Une calculatrice qui fait 2 + 2",
              "why": "Une calculatrice suit des étapes écrites par une personne. Elle donne toujours la même réponse et n’apprend jamais."
            },
            "vi": {
              "label": "Máy tính bỏ túi cộng 2 + 2",
              "why": "Máy tính bỏ túi làm theo các bước do người viết. Nó luôn cho cùng một đáp án và không bao giờ học."
            }
          }
        },
        {
          "id": "alarm",
          "emoji": "⏰",
          "bin": "rules",
          "label": "An alarm clock ringing at 7:00",
          "why": "The alarm rings because of one fixed rule: “at 7:00, ring”. It learned nothing.",
          "translations": {
            "fr": {
              "label": "Un réveil qui sonne à 7 h 00",
              "why": "Le réveil sonne à cause d’une seule règle fixe : « à 7 h, sonner ». Il n’a rien appris."
            },
            "vi": {
              "label": "Đồng hồ báo thức reo lúc 7 giờ",
              "why": "Đồng hồ reo vì một quy tắc cố định: “7 giờ thì reo”. Nó không học gì cả."
            }
          }
        },
        {
          "id": "traffic-lights",
          "emoji": "🚦",
          "bin": "rules",
          "label": "Traffic lights changing on a timer",
          "why": "A timer switches the lights after a set number of seconds. That is a rule, not learning.",
          "translations": {
            "fr": {
              "label": "Des feux qui changent avec un minuteur",
              "why": "Un minuteur change les feux après un nombre fixe de secondes. C’est une règle, pas un apprentissage."
            },
            "vi": {
              "label": "Đèn giao thông đổi màu theo giờ hẹn",
              "why": "Bộ hẹn giờ đổi đèn sau một số giây cố định. Đó là quy tắc, không phải học."
            }
          }
        },
        {
          "id": "vending-machine",
          "emoji": "🥤",
          "bin": "rules",
          "label": "A vending machine giving a drink for coins",
          "why": "“Enough coins in, drink out” is a fixed rule the maker built in.",
          "translations": {
            "fr": {
              "label": "Un distributeur qui donne une boisson contre des pièces",
              "why": "« Assez de pièces, une boisson sort » : c’est une règle fixe prévue par le fabricant."
            },
            "vi": {
              "label": "Máy bán nước đưa nước khi nhận tiền xu",
              "why": "“Đủ tiền thì ra nước” là quy tắc cố định do nhà sản xuất cài sẵn."
            }
          }
        },
        {
          "id": "spam-filter",
          "emoji": "📧",
          "bin": "learned",
          "label": "An email app moving junk mail to Spam",
          "why": "The spam filter learned what junk looks like from millions of emails that people marked as spam.",
          "translations": {
            "fr": {
              "label": "Une messagerie qui range les pubs dans Spam",
              "why": "Le filtre a appris à reconnaître les pubs grâce à des millions d’e-mails marqués comme spam."
            },
            "vi": {
              "label": "Ứng dụng email chuyển thư rác vào mục Spam",
              "why": "Bộ lọc thư rác đã học thư rác trông thế nào từ hàng triệu email người dùng đánh dấu là spam."
            }
          }
        },
        {
          "id": "face-finder",
          "emoji": "📷",
          "bin": "learned",
          "label": "A phone camera finding faces in a photo",
          "why": "Nobody can write a rule for every face. The camera learned faces from huge numbers of example photos.",
          "translations": {
            "fr": {
              "label": "Un appareil photo qui trouve les visages",
              "why": "Personne ne peut écrire une règle pour chaque visage. L’appareil a appris avec d’énormes quantités de photos."
            },
            "vi": {
              "label": "Camera điện thoại tìm khuôn mặt trong ảnh",
              "why": "Không ai viết được quy tắc cho mọi khuôn mặt. Camera đã học từ rất nhiều ảnh ví dụ."
            }
          }
        },
        {
          "id": "video-picks",
          "emoji": "▶️",
          "bin": "learned",
          "label": "A video app choosing what to show you next",
          "why": "It learned from what millions of people watched, skipped and liked, and keeps learning from you.",
          "translations": {
            "fr": {
              "label": "Une appli vidéo qui choisit la suivante",
              "why": "Elle a appris de ce que des millions de gens ont regardé, passé ou aimé, et elle apprend encore de toi."
            },
            "vi": {
              "label": "Ứng dụng video chọn video tiếp theo cho em",
              "why": "Nó học từ những gì hàng triệu người đã xem, bỏ qua và thích, và vẫn học tiếp từ em."
            }
          }
        },
        {
          "id": "translator",
          "emoji": "🌐",
          "bin": "learned",
          "label": "An app translating a sentence into another language",
          "why": "It learned from millions of texts that people had already translated, not from a list of rules.",
          "translations": {
            "fr": {
              "label": "Une appli qui traduit une phrase dans une autre langue",
              "why": "Elle a appris avec des millions de textes déjà traduits par des gens, pas avec une liste de règles."
            },
            "vi": {
              "label": "Ứng dụng dịch một câu sang ngôn ngữ khác",
              "why": "Nó học từ hàng triệu văn bản người ta đã dịch, không phải từ một danh sách quy tắc."
            }
          }
        }
      ]
    },
    "learning": {
      "prediction": {
        "id": "video-or-calculator",
        "options": [
          {
            "id": "calculator",
            "correct": false,
            "text": "The calculator",
            "translations": {
              "fr": {
                "text": "La calculatrice"
              },
              "vi": {
                "text": "Máy tính bỏ túi"
              }
            }
          },
          {
            "id": "video-app",
            "correct": true,
            "text": "The app that picks your next video",
            "translations": {
              "fr": {
                "text": "L’appli qui choisit ta prochaine vidéo"
              },
              "vi": {
                "text": "Ứng dụng chọn video tiếp theo cho em"
              }
            }
          },
          {
            "id": "both",
            "correct": false,
            "text": "Both of them",
            "translations": {
              "fr": {
                "text": "Les deux"
              },
              "vi": {
                "text": "Cả hai"
              }
            }
          }
        ],
        "question": "Which one do you think is AI?",
        "why": "The video app learned from what millions of people watched. The calculator only follows rules someone wrote.",
        "translations": {
          "fr": {
            "question": "Lequel est de l’IA, à ton avis ?",
            "why": "L’appli vidéo a appris de ce que des millions de gens ont regardé. La calculatrice suit seulement des règles écrites par quelqu’un."
          },
          "vi": {
            "question": "Theo em, cái nào là AI?",
            "why": "Ứng dụng video học từ những gì hàng triệu người đã xem. Máy tính bỏ túi chỉ làm theo quy tắc người khác viết."
          }
        }
      },
      "what_ifs": [
        {
          "id": "no-junk",
          "options": [
            {
              "id": "yes-knows",
              "correct": false,
              "text": "Yes, it already knows",
              "translations": {
                "fr": {
                  "text": "Oui, il le sait déjà"
                },
                "vi": {
                  "text": "Có, nó biết sẵn rồi"
                }
              }
            },
            {
              "id": "no-examples",
              "correct": true,
              "text": "No, it has no examples to learn from",
              "translations": {
                "fr": {
                  "text": "Non, il n’a aucun exemple pour apprendre"
                },
                "vi": {
                  "text": "Không, nó không có ví dụ để học"
                }
              }
            },
            {
              "id": "sometimes",
              "correct": false,
              "text": "Only on some days",
              "translations": {
                "fr": {
                  "text": "Seulement certains jours"
                },
                "vi": {
                  "text": "Chỉ vào vài ngày"
                }
              }
            }
          ],
          "state": null,
          "label": "What if the spam filter never saw any junk mail?",
          "question": "Could it still find spam?",
          "why": "No. A learning program only knows what its examples showed it. With no junk examples, it has nothing to learn from.",
          "translations": {
            "fr": {
              "label": "Et si le filtre n’avait jamais vu de pub ?",
              "question": "Pourrait-il quand même trouver les spams ?",
              "why": "Non. Un programme qui apprend ne sait que ce que ses exemples lui ont montré. Sans exemples de pub, il n’a rien à apprendre."
            },
            "vi": {
              "label": "Nếu bộ lọc chưa từng thấy thư rác thì sao?",
              "question": "Nó còn tìm được thư rác không?",
              "why": "Không. Chương trình học chỉ biết những gì ví dụ cho nó thấy. Không có ví dụ thư rác thì nó không có gì để học."
            }
          }
        },
        {
          "id": "new-alarm-rule",
          "options": [
            {
              "id": "it-learned",
              "correct": false,
              "text": "Yes, it learned a new time",
              "translations": {
                "fr": {
                  "text": "Oui, il a appris une nouvelle heure"
                },
                "vi": {
                  "text": "Có, nó học được giờ mới"
                }
              }
            },
            {
              "id": "person-changed",
              "correct": true,
              "text": "No, a person changed its rule",
              "translations": {
                "fr": {
                  "text": "Non, une personne a changé sa règle"
                },
                "vi": {
                  "text": "Không, một người đã đổi quy tắc của nó"
                }
              }
            },
            {
              "id": "became-ai",
              "correct": false,
              "text": "It turned into AI",
              "translations": {
                "fr": {
                  "text": "Il est devenu une IA"
                },
                "vi": {
                  "text": "Nó đã trở thành AI"
                }
              }
            }
          ],
          "state": null,
          "label": "What if someone changes the alarm to 6:30?",
          "question": "Did the alarm clock learn something?",
          "why": "No. A person changed the rule. The clock didn’t look at any examples, so it didn’t learn.",
          "translations": {
            "fr": {
              "label": "Et si quelqu’un règle le réveil sur 6 h 30 ?",
              "question": "Est-ce que le réveil a appris quelque chose ?",
              "why": "Non. C’est une personne qui a changé la règle. Le réveil n’a regardé aucun exemple : il n’a pas appris."
            },
            "vi": {
              "label": "Nếu ai đó chỉnh báo thức sang 6 giờ 30 thì sao?",
              "question": "Đồng hồ báo thức có học được gì không?",
              "why": "Không. Một người đã đổi quy tắc. Đồng hồ không xem ví dụ nào nên nó không học."
            }
          }
        }
      ],
      "recall": [
        {
          "id": "what-makes-ai",
          "options": [
            {
              "id": "learns",
              "correct": true,
              "text": "It learns patterns from examples",
              "translations": {
                "fr": {
                  "text": "Il apprend des régularités avec des exemples"
                },
                "vi": {
                  "text": "Nó học quy luật từ ví dụ"
                }
              }
            },
            {
              "id": "plugged-in",
              "correct": false,
              "text": "It is plugged in",
              "translations": {
                "fr": {
                  "text": "Il est branché"
                },
                "vi": {
                  "text": "Nó được cắm điện"
                }
              }
            },
            {
              "id": "screen",
              "correct": false,
              "text": "It has a screen",
              "translations": {
                "fr": {
                  "text": "Il a un écran"
                },
                "vi": {
                  "text": "Nó có màn hình"
                }
              }
            }
          ],
          "question": "What makes a program AI?",
          "why": "AI programs learn patterns from examples instead of only following rules a person wrote.",
          "translations": {
            "fr": {
              "question": "Qu’est-ce qui fait qu’un programme est une IA ?",
              "why": "Les programmes d’IA apprennent des régularités avec des exemples au lieu de seulement suivre des règles écrites."
            },
            "vi": {
              "question": "Điều gì làm một chương trình trở thành AI?",
              "why": "Chương trình AI học quy luật từ ví dụ thay vì chỉ làm theo quy tắc người viết."
            }
          }
        },
        {
          "id": "music-app",
          "options": [
            {
              "id": "listened",
              "correct": true,
              "text": "It learned from what many people listened to",
              "translations": {
                "fr": {
                  "text": "Elle a appris de ce que beaucoup de gens écoutent"
                },
                "vi": {
                  "text": "Nó học từ những gì nhiều người đã nghe"
                }
              }
            },
            {
              "id": "person-picked",
              "correct": false,
              "text": "Someone picked every song just for you",
              "translations": {
                "fr": {
                  "text": "Quelqu’un a choisi chaque chanson pour toi"
                },
                "vi": {
                  "text": "Có người chọn từng bài riêng cho em"
                }
              }
            },
            {
              "id": "random",
              "correct": false,
              "text": "It picks songs at random",
              "translations": {
                "fr": {
                  "text": "Elle choisit au hasard"
                },
                "vi": {
                  "text": "Nó chọn bài ngẫu nhiên"
                }
              }
            }
          ],
          "question": "A music app suggests songs you might like. How did it get good at that?",
          "why": "It learned from what huge numbers of people listened to, which is learning from examples.",
          "translations": {
            "fr": {
              "question": "Une appli de musique te propose des chansons. Comment est-elle devenue douée ?",
              "why": "Elle a appris de ce que d’énormes quantités de gens ont écouté : c’est apprendre avec des exemples."
            },
            "vi": {
              "question": "Ứng dụng nhạc gợi ý bài em có thể thích. Sao nó giỏi vậy?",
              "why": "Nó học từ những gì rất nhiều người đã nghe, tức là học từ ví dụ."
            }
          }
        }
      ]
    },
    "translations": {
      "fr": {
        "title": "Est-ce de l’IA ou pas ?",
        "summary": "Trie des machines du quotidien : lesquelles suivent des règles, lesquelles ont appris avec des exemples ?",
        "hook": "Ton réveil et ton appli vidéo « décident » tous les deux. Un seul est une IA. Lequel ?",
        "big_idea": "Un programme normal suit des règles écrites par une personne, étape par étape. Une IA est différente : elle apprend des régularités avec beaucoup d’exemples, puis s’en sert pour des choses qu’elle n’a jamais vues."
      },
      "vi": {
        "title": "Có phải AI không?",
        "summary": "Phân loại máy móc quanh em: cái nào làm theo quy tắc, cái nào học từ ví dụ?",
        "hook": "Đồng hồ báo thức và ứng dụng video đều “quyết định”. Chỉ một trong hai là AI. Cái nào?",
        "big_idea": "Chương trình thường làm theo quy tắc do người viết, từng bước một. AI thì khác: nó học quy luật từ rất nhiều ví dụ, rồi dùng chúng cho những thứ nó chưa từng thấy."
      }
    }
  },
  {
    "slug": "exact-instructions",
    "number": 2,
    "title": "Robots need exact instructions",
    "summary": "Put the steps in order so a robot can make a jam sandwich. It does exactly what you say.",
    "hook": "Our robot chef tried to spread jam with no knife. Can you write a program it can really follow?",
    "big_idea": "Computers and robots follow instructions exactly, in order. They can’t guess what you meant. Even AI runs on programs underneath, so clear, complete steps matter.",
    "mode": "sequence",
    "minutes": 8,
    "activity": {
      "mode": "sequence",
      "steps": [
        {
          "id": "open-drawer",
          "needs": [],
          "label": "Open the drawer",
          "fail": "I can’t open the drawer.",
          "translations": {
            "fr": {
              "label": "Ouvrir le tiroir",
              "fail": "Je n’arrive pas à ouvrir le tiroir."
            },
            "vi": {
              "label": "Mở ngăn kéo",
              "fail": "Tôi không mở được ngăn kéo."
            }
          }
        },
        {
          "id": "take-knife",
          "needs": [
            "open-drawer"
          ],
          "label": "Take out the knife",
          "fail": "I can’t take the knife: the drawer is still closed.",
          "translations": {
            "fr": {
              "label": "Prendre le couteau",
              "fail": "Je ne peux pas prendre le couteau : le tiroir est fermé."
            },
            "vi": {
              "label": "Lấy con dao ra",
              "fail": "Tôi không lấy được dao: ngăn kéo vẫn đóng."
            }
          }
        },
        {
          "id": "open-bag",
          "needs": [],
          "label": "Open the bread bag",
          "fail": "I can’t open the bag.",
          "translations": {
            "fr": {
              "label": "Ouvrir le sachet de pain",
              "fail": "Je n’arrive pas à ouvrir le sachet."
            },
            "vi": {
              "label": "Mở túi bánh mì",
              "fail": "Tôi không mở được túi."
            }
          }
        },
        {
          "id": "take-bread",
          "needs": [
            "open-bag"
          ],
          "label": "Take out two slices of bread",
          "fail": "I can’t take the bread: the bag is still closed.",
          "translations": {
            "fr": {
              "label": "Sortir deux tranches de pain",
              "fail": "Je ne peux pas prendre le pain : le sachet est fermé."
            },
            "vi": {
              "label": "Lấy ra hai lát bánh mì",
              "fail": "Tôi không lấy được bánh: túi vẫn đóng."
            }
          }
        },
        {
          "id": "open-jar",
          "needs": [],
          "label": "Open the jam jar",
          "fail": "I can’t open the jar.",
          "translations": {
            "fr": {
              "label": "Ouvrir le pot de confiture",
              "fail": "Je n’arrive pas à ouvrir le pot."
            },
            "vi": {
              "label": "Mở hũ mứt",
              "fail": "Tôi không mở được hũ."
            }
          }
        },
        {
          "id": "spread-jam",
          "needs": [
            "take-knife",
            "take-bread",
            "open-jar"
          ],
          "label": "Spread jam on one slice",
          "fail": "I can’t spread jam: I need the knife, the bread and an open jar first.",
          "translations": {
            "fr": {
              "label": "Étaler la confiture sur une tranche",
              "fail": "Je ne peux pas étaler : il me faut d’abord le couteau, le pain et le pot ouvert."
            },
            "vi": {
              "label": "Phết mứt lên một lát bánh",
              "fail": "Tôi không phết mứt được: tôi cần dao, bánh mì và hũ mứt đã mở trước."
            }
          }
        },
        {
          "id": "top-slice",
          "needs": [
            "spread-jam"
          ],
          "label": "Put the other slice on top",
          "fail": "I can’t close the sandwich: there’s no jam on the bread yet.",
          "translations": {
            "fr": {
              "label": "Poser l’autre tranche dessus",
              "fail": "Je ne peux pas fermer le sandwich : il n’y a pas encore de confiture."
            },
            "vi": {
              "label": "Đặt lát bánh còn lại lên trên",
              "fail": "Tôi không gập bánh được: chưa có mứt trên bánh."
            }
          }
        }
      ],
      "goal": [
        "open-drawer",
        "take-knife",
        "open-bag",
        "take-bread",
        "open-jar",
        "spread-jam",
        "top-slice"
      ],
      "unfinished": "I did every step you gave me, but the sandwich isn’t finished. Some steps are missing.",
      "success": "Done! One jam sandwich, made exactly as you said.",
      "translations": {
        "fr": {
          "unfinished": "J’ai fait toutes tes étapes, mais le sandwich n’est pas fini. Il manque des étapes.",
          "success": "Terminé ! Un sandwich à la confiture, fait exactement comme tu l’as dit."
        },
        "vi": {
          "unfinished": "Tôi đã làm hết các bước em đưa, nhưng bánh chưa xong. Còn thiếu bước.",
          "success": "Xong! Một chiếc bánh mì mứt, làm đúng như em nói."
        }
      }
    },
    "learning": {
      "prediction": {
        "id": "jam-before-knife",
        "options": [
          {
            "id": "gets-knife",
            "correct": false,
            "text": "It gets the knife by itself",
            "translations": {
              "fr": {
                "text": "Il va chercher le couteau tout seul"
              },
              "vi": {
                "text": "Nó tự đi lấy dao"
              }
            }
          },
          {
            "id": "stops",
            "correct": true,
            "text": "It stops: it has no knife",
            "translations": {
              "fr": {
                "text": "Il s’arrête : il n’a pas de couteau"
              },
              "vi": {
                "text": "Nó dừng lại: nó không có dao"
              }
            }
          },
          {
            "id": "uses-finger",
            "correct": false,
            "text": "It spreads the jam with its finger",
            "translations": {
              "fr": {
                "text": "Il étale avec son doigt"
              },
              "vi": {
                "text": "Nó phết mứt bằng ngón tay"
              }
            }
          }
        ],
        "question": "If the program says “Spread jam” before “Take out the knife”, what will the robot do?",
        "why": "A robot does exactly what the program says, in that order. It can’t guess a missing step, so it stops.",
        "translations": {
          "fr": {
            "question": "Si le programme dit « Étaler la confiture » avant « Prendre le couteau », que fera le robot ?",
            "why": "Un robot fait exactement ce que dit le programme, dans cet ordre. Il ne devine pas l’étape qui manque : il s’arrête."
          },
          "vi": {
            "question": "Nếu chương trình ghi “Phết mứt” trước “Lấy con dao ra”, rô-bốt sẽ làm gì?",
            "why": "Rô-bốt làm đúng những gì chương trình ghi, theo đúng thứ tự. Nó không đoán được bước bị thiếu nên nó dừng lại."
          }
        }
      },
      "what_ifs": [
        {
          "id": "skip-drawer",
          "options": [
            {
              "id": "finds-knife",
              "correct": false,
              "text": "It finds the knife anyway",
              "translations": {
                "fr": {
                  "text": "Il trouve quand même le couteau"
                },
                "vi": {
                  "text": "Nó vẫn tìm được dao"
                }
              }
            },
            {
              "id": "stops-at-knife",
              "correct": true,
              "text": "It stops at “Take out the knife”",
              "translations": {
                "fr": {
                  "text": "Il s’arrête à « Prendre le couteau »"
                },
                "vi": {
                  "text": "Nó dừng ở bước “Lấy con dao ra”"
                }
              }
            },
            {
              "id": "skips-to-end",
              "correct": false,
              "text": "It skips to the end",
              "translations": {
                "fr": {
                  "text": "Il saute à la fin"
                },
                "vi": {
                  "text": "Nó nhảy đến cuối"
                }
              }
            }
          ],
          "state": {
            "mode": "sequence",
            "program": [
              "open-bag",
              "take-bread",
              "open-jar",
              "take-knife",
              "spread-jam",
              "top-slice"
            ],
            "runs": [
              [
                "open-bag",
                "take-bread",
                "open-jar",
                "take-knife",
                "spread-jam",
                "top-slice"
              ]
            ]
          },
          "label": "What if we skip “Open the drawer”?",
          "question": "What will the robot do?",
          "why": "It stops at “Take out the knife”. You know a drawer must be opened first, but the robot only knows what the program says.",
          "translations": {
            "fr": {
              "label": "Et si on oublie « Ouvrir le tiroir » ?",
              "question": "Que va faire le robot ?",
              "why": "Il s’arrête à « Prendre le couteau ». Toi, tu sais qu’il faut ouvrir le tiroir, mais le robot ne sait que ce que dit le programme."
            },
            "vi": {
              "label": "Nếu bỏ bước “Mở ngăn kéo” thì sao?",
              "question": "Rô-bốt sẽ làm gì?",
              "why": "Nó dừng ở bước “Lấy con dao ra”. Em biết phải mở ngăn kéo trước, nhưng rô-bốt chỉ biết những gì chương trình ghi."
            }
          }
        },
        {
          "id": "top-first",
          "options": [
            {
              "id": "stops-at-once",
              "correct": true,
              "text": "It stops at the very first step",
              "translations": {
                "fr": {
                  "text": "Il s’arrête dès la première étape"
                },
                "vi": {
                  "text": "Nó dừng ngay ở bước đầu tiên"
                }
              }
            },
            {
              "id": "upside-down",
              "correct": false,
              "text": "It makes the sandwich upside down",
              "translations": {
                "fr": {
                  "text": "Il fait le sandwich à l’envers"
                },
                "vi": {
                  "text": "Nó làm bánh lộn ngược"
                }
              }
            },
            {
              "id": "does-it-later",
              "correct": false,
              "text": "It waits and does that step later",
              "translations": {
                "fr": {
                  "text": "Il attend et le fait plus tard"
                },
                "vi": {
                  "text": "Nó đợi và làm bước đó sau"
                }
              }
            }
          ],
          "state": {
            "mode": "sequence",
            "program": [
              "top-slice",
              "open-drawer",
              "take-knife",
              "open-bag",
              "take-bread",
              "open-jar",
              "spread-jam"
            ],
            "runs": [
              [
                "top-slice",
                "open-drawer",
                "take-knife",
                "open-bag",
                "take-bread",
                "open-jar",
                "spread-jam"
              ]
            ]
          },
          "label": "What if “Put the other slice on top” comes first?",
          "question": "What will the robot do?",
          "why": "It stops at once. A program runs from the top, one step at a time, and the first step can’t work yet.",
          "translations": {
            "fr": {
              "label": "Et si « Poser l’autre tranche dessus » vient en premier ?",
              "question": "Que va faire le robot ?",
              "why": "Il s’arrête tout de suite. Un programme s’exécute depuis le haut, une étape à la fois, et la première ne peut pas encore marcher."
            },
            "vi": {
              "label": "Nếu bước “Đặt lát bánh còn lại lên trên” đứng đầu thì sao?",
              "question": "Rô-bốt sẽ làm gì?",
              "why": "Nó dừng ngay. Chương trình chạy từ trên xuống, từng bước một, và bước đầu tiên chưa thể làm được."
            }
          }
        }
      ],
      "recall": [
        {
          "id": "every-step",
          "options": [
            {
              "id": "only-told",
              "correct": true,
              "text": "A computer does only what it is told",
              "translations": {
                "fr": {
                  "text": "Un ordinateur fait seulement ce qu’on lui dit"
                },
                "vi": {
                  "text": "Máy tính chỉ làm những gì được bảo"
                }
              }
            },
            {
              "id": "likes-lists",
              "correct": false,
              "text": "Computers like long lists",
              "translations": {
                "fr": {
                  "text": "Les ordinateurs aiment les longues listes"
                },
                "vi": {
                  "text": "Máy tính thích danh sách dài"
                }
              }
            },
            {
              "id": "slower",
              "correct": false,
              "text": "To make it slower",
              "translations": {
                "fr": {
                  "text": "Pour qu’il aille moins vite"
                },
                "vi": {
                  "text": "Để nó chạy chậm hơn"
                }
              }
            }
          ],
          "question": "Why must a program list every single step?",
          "why": "A computer does only what it is told. It can’t fill in steps that seem obvious to you.",
          "translations": {
            "fr": {
              "question": "Pourquoi un programme doit-il donner chaque étape ?",
              "why": "Un ordinateur fait seulement ce qu’on lui dit. Il ne peut pas deviner les étapes qui te semblent évidentes."
            },
            "vi": {
              "question": "Vì sao chương trình phải ghi đủ từng bước?",
              "why": "Máy tính chỉ làm những gì được bảo. Nó không tự thêm những bước mà em thấy hiển nhiên."
            }
          }
        },
        {
          "id": "milk-bottle",
          "options": [
            {
              "id": "stops-closed",
              "correct": true,
              "text": "It stops: the bottle is closed",
              "translations": {
                "fr": {
                  "text": "Il s’arrête : la bouteille est fermée"
                },
                "vi": {
                  "text": "Nó dừng: chai vẫn đóng"
                }
              }
            },
            {
              "id": "opens-first",
              "correct": false,
              "text": "It opens the bottle first by itself",
              "translations": {
                "fr": {
                  "text": "Il ouvre d’abord la bouteille tout seul"
                },
                "vi": {
                  "text": "Nó tự mở chai trước"
                }
              }
            },
            {
              "id": "pours-water",
              "correct": false,
              "text": "It pours water instead",
              "translations": {
                "fr": {
                  "text": "Il verse de l’eau à la place"
                },
                "vi": {
                  "text": "Nó rót nước thay vào"
                }
              }
            }
          ],
          "question": "A robot’s program says “Pour the milk” before “Open the bottle”. What happens?",
          "why": "The robot follows the order it was given, so it tries to pour from a closed bottle and stops.",
          "translations": {
            "fr": {
              "question": "Le programme d’un robot dit « Verser le lait » avant « Ouvrir la bouteille ». Que se passe-t-il ?",
              "why": "Le robot suit l’ordre donné : il essaie de verser avec la bouteille fermée et s’arrête."
            },
            "vi": {
              "question": "Chương trình rô-bốt ghi “Rót sữa” trước “Mở chai”. Chuyện gì xảy ra?",
              "why": "Rô-bốt làm theo thứ tự được giao nên nó cố rót khi chai còn đóng và dừng lại."
            }
          }
        }
      ]
    },
    "translations": {
      "fr": {
        "title": "Les robots ont besoin d’instructions exactes",
        "summary": "Mets les étapes dans l’ordre pour qu’un robot fasse un sandwich. Il fait exactement ce que tu dis.",
        "hook": "Notre robot cuisinier a voulu étaler de la confiture sans couteau. Sauras-tu écrire un programme qu’il peut suivre ?",
        "big_idea": "Les ordinateurs et les robots suivent les instructions exactement, dans l’ordre. Ils ne devinent pas ce que tu voulais dire. Même l’IA tourne sur des programmes : des étapes claires et complètes comptent."
      },
      "vi": {
        "title": "Rô-bốt cần chỉ dẫn chính xác",
        "summary": "Sắp xếp các bước để rô-bốt làm bánh mì mứt. Nó làm đúng y như em nói.",
        "hook": "Rô-bốt đầu bếp của chúng ta định phết mứt mà không có dao. Em viết được chương trình nó làm theo được không?",
        "big_idea": "Máy tính và rô-bốt làm theo chỉ dẫn chính xác, theo thứ tự. Chúng không đoán được ý em. Ngay cả AI cũng chạy trên chương trình, nên các bước rõ ràng và đầy đủ rất quan trọng."
      }
    }
  },
  {
    "slug": "learning-from-examples",
    "number": 3,
    "title": "Learning from examples",
    "summary": "Teach a machine to tell blips from blops, then test it on shapes it has never seen.",
    "hook": "Blips and blops are new shapes from a made-up planet. The machine has never seen one. Can you teach it?",
    "big_idea": "Machine learning means learning from examples. You show the machine examples with the right answer; it compares each new thing with the examples it knows. Varied examples help it find the pattern that really matters.",
    "mode": "train",
    "minutes": 10,
    "activity": {
      "mode": "train",
      "classes": [
        {
          "id": "blip",
          "emoji": "✴️",
          "label": "Blip",
          "translations": {
            "fr": {
              "label": "Blip"
            },
            "vi": {
              "label": "Blip"
            }
          }
        },
        {
          "id": "blop",
          "emoji": "🟢",
          "label": "Blop",
          "translations": {
            "fr": {
              "label": "Blop"
            },
            "vi": {
              "label": "Blop"
            }
          }
        }
      ],
      "examples": [
        {
          "id": "blip-small",
          "emoji": "✴️",
          "answer": "blip",
          "features": [
            9,
            2
          ],
          "label": "Small blip, 9 spikes",
          "translations": {
            "fr": {
              "label": "Petit blip, 9 piquants"
            },
            "vi": {
              "label": "Blip nhỏ, 9 gai"
            }
          }
        },
        {
          "id": "blip-big",
          "emoji": "✴️",
          "answer": "blip",
          "features": [
            7,
            8
          ],
          "label": "Big blip, 7 spikes",
          "translations": {
            "fr": {
              "label": "Gros blip, 7 piquants"
            },
            "vi": {
              "label": "Blip to, 7 gai"
            }
          }
        },
        {
          "id": "blip-medium",
          "emoji": "✴️",
          "answer": "blip",
          "features": [
            8,
            5
          ],
          "label": "Medium blip, 8 spikes",
          "translations": {
            "fr": {
              "label": "Blip moyen, 8 piquants"
            },
            "vi": {
              "label": "Blip vừa, 8 gai"
            }
          }
        },
        {
          "id": "blip-giant",
          "emoji": "✴️",
          "answer": "blip",
          "features": [
            10,
            9
          ],
          "label": "Giant blip, 10 spikes",
          "translations": {
            "fr": {
              "label": "Blip géant, 10 piquants"
            },
            "vi": {
              "label": "Blip khổng lồ, 10 gai"
            }
          }
        },
        {
          "id": "blip-tiny",
          "emoji": "✴️",
          "answer": "blip",
          "features": [
            6,
            1
          ],
          "label": "Tiny blip, 6 spikes",
          "translations": {
            "fr": {
              "label": "Minuscule blip, 6 piquants"
            },
            "vi": {
              "label": "Blip tí hon, 6 gai"
            }
          }
        },
        {
          "id": "blop-big",
          "emoji": "🟢",
          "answer": "blop",
          "features": [
            1,
            8
          ],
          "label": "Big blop, 1 spike",
          "translations": {
            "fr": {
              "label": "Gros blop, 1 piquant"
            },
            "vi": {
              "label": "Blop to, 1 gai"
            }
          }
        },
        {
          "id": "blop-small",
          "emoji": "🟢",
          "answer": "blop",
          "features": [
            2,
            2
          ],
          "label": "Small blop, 2 spikes",
          "translations": {
            "fr": {
              "label": "Petit blop, 2 piquants"
            },
            "vi": {
              "label": "Blop nhỏ, 2 gai"
            }
          }
        },
        {
          "id": "blop-medium",
          "emoji": "🟢",
          "answer": "blop",
          "features": [
            0,
            5
          ],
          "label": "Medium blop, no spikes",
          "translations": {
            "fr": {
              "label": "Blop moyen, sans piquant"
            },
            "vi": {
              "label": "Blop vừa, không gai"
            }
          }
        },
        {
          "id": "blop-giant",
          "emoji": "🟢",
          "answer": "blop",
          "features": [
            3,
            9
          ],
          "label": "Giant blop, 3 spikes",
          "translations": {
            "fr": {
              "label": "Blop géant, 3 piquants"
            },
            "vi": {
              "label": "Blop khổng lồ, 3 gai"
            }
          }
        },
        {
          "id": "blop-tiny",
          "emoji": "🟢",
          "answer": "blop",
          "features": [
            1,
            1
          ],
          "label": "Tiny blop, 1 spike",
          "translations": {
            "fr": {
              "label": "Minuscule blop, 1 piquant"
            },
            "vi": {
              "label": "Blop tí hon, 1 gai"
            }
          }
        }
      ],
      "tests": [
        {
          "id": "test-1",
          "emoji": "✴️",
          "answer": "blip",
          "features": [
            8,
            1
          ],
          "label": "Tiny shape, 8 spikes",
          "translations": {
            "fr": {
              "label": "Minuscule forme, 8 piquants"
            },
            "vi": {
              "label": "Hình tí hon, 8 gai"
            }
          }
        },
        {
          "id": "test-2",
          "emoji": "✴️",
          "answer": "blip",
          "features": [
            9,
            9
          ],
          "label": "Giant shape, 9 spikes",
          "translations": {
            "fr": {
              "label": "Forme géante, 9 piquants"
            },
            "vi": {
              "label": "Hình khổng lồ, 9 gai"
            }
          }
        },
        {
          "id": "test-3",
          "emoji": "✴️",
          "answer": "blip",
          "features": [
            6,
            6
          ],
          "label": "Medium shape, 6 spikes",
          "translations": {
            "fr": {
              "label": "Forme moyenne, 6 piquants"
            },
            "vi": {
              "label": "Hình vừa, 6 gai"
            }
          }
        },
        {
          "id": "test-4",
          "emoji": "✴️",
          "answer": "blip",
          "features": [
            7,
            3
          ],
          "label": "Small shape, 7 spikes",
          "translations": {
            "fr": {
              "label": "Petite forme, 7 piquants"
            },
            "vi": {
              "label": "Hình nhỏ, 7 gai"
            }
          }
        },
        {
          "id": "test-5",
          "emoji": "🟢",
          "answer": "blop",
          "features": [
            2,
            8
          ],
          "label": "Big shape, 2 spikes",
          "translations": {
            "fr": {
              "label": "Grosse forme, 2 piquants"
            },
            "vi": {
              "label": "Hình to, 2 gai"
            }
          }
        },
        {
          "id": "test-6",
          "emoji": "🟢",
          "answer": "blop",
          "features": [
            1,
            4
          ],
          "label": "Medium shape, 1 spike",
          "translations": {
            "fr": {
              "label": "Forme moyenne, 1 piquant"
            },
            "vi": {
              "label": "Hình vừa, 1 gai"
            }
          }
        },
        {
          "id": "test-7",
          "emoji": "🟢",
          "answer": "blop",
          "features": [
            0,
            9
          ],
          "label": "Giant shape, no spikes",
          "translations": {
            "fr": {
              "label": "Forme géante, sans piquant"
            },
            "vi": {
              "label": "Hình khổng lồ, không gai"
            }
          }
        },
        {
          "id": "test-8",
          "emoji": "🟢",
          "answer": "blop",
          "features": [
            3,
            2
          ],
          "label": "Small shape, 3 spikes",
          "translations": {
            "fr": {
              "label": "Petite forme, 3 piquants"
            },
            "vi": {
              "label": "Hình nhỏ, 3 gai"
            }
          }
        }
      ],
      "start": [],
      "target": 8
    },
    "learning": {
      "prediction": {
        "id": "how-decides",
        "options": [
          {
            "id": "compares",
            "correct": true,
            "text": "It compares it with the examples it was shown",
            "translations": {
              "fr": {
                "text": "Elle la compare aux exemples qu’on lui a montrés"
              },
              "vi": {
                "text": "Nó so sánh với các ví dụ đã được cho xem"
              }
            }
          },
          {
            "id": "internet",
            "correct": false,
            "text": "It looks the answer up on the internet",
            "translations": {
              "fr": {
                "text": "Elle cherche la réponse sur Internet"
              },
              "vi": {
                "text": "Nó tra đáp án trên mạng"
              }
            }
          },
          {
            "id": "asks-you",
            "correct": false,
            "text": "It asks you every time",
            "translations": {
              "fr": {
                "text": "Elle te demande à chaque fois"
              },
              "vi": {
                "text": "Lần nào nó cũng hỏi em"
              }
            }
          }
        ],
        "question": "How will the machine decide if a new shape is a blip?",
        "why": "It finds the example that looks most like the new shape and copies its label. So it can only be as good as its examples.",
        "translations": {
          "fr": {
            "question": "Comment la machine va-t-elle décider si une forme est un blip ?",
            "why": "Elle cherche l’exemple qui ressemble le plus à la nouvelle forme et recopie son étiquette. Elle ne peut donc pas faire mieux que ses exemples."
          },
          "vi": {
            "question": "Máy sẽ quyết định một hình mới có phải blip không bằng cách nào?",
            "why": "Nó tìm ví dụ giống hình mới nhất rồi chép nhãn của ví dụ đó. Nên nó chỉ giỏi bằng các ví dụ của nó."
          }
        }
      },
      "what_ifs": [
        {
          "id": "only-blips",
          "options": [
            {
              "id": "all-8",
              "correct": false,
              "text": "All 8",
              "translations": {
                "fr": {
                  "text": "Les 8"
                },
                "vi": {
                  "text": "Cả 8"
                }
              }
            },
            {
              "id": "half",
              "correct": true,
              "text": "Only half of them",
              "translations": {
                "fr": {
                  "text": "Seulement la moitié"
                },
                "vi": {
                  "text": "Chỉ một nửa"
                }
              }
            },
            {
              "id": "none",
              "correct": false,
              "text": "None of them",
              "translations": {
                "fr": {
                  "text": "Aucune"
                },
                "vi": {
                  "text": "Không hình nào"
                }
              }
            }
          ],
          "state": {
            "mode": "train",
            "training": [
              "blip-small",
              "blip-big",
              "blip-medium",
              "blip-giant",
              "blip-tiny"
            ],
            "tests": [
              [
                "blip-small",
                "blip-big",
                "blip-medium",
                "blip-giant",
                "blip-tiny"
              ]
            ]
          },
          "label": "What if we only show it blips?",
          "question": "How many of the 8 shapes will it get right?",
          "why": "It only knows blips, so it calls every shape a blip. The 4 blips are right and the 4 blops are all wrong.",
          "translations": {
            "fr": {
              "label": "Et si on ne lui montre que des blips ?",
              "question": "Combien des 8 formes aura-t-elle juste ?",
              "why": "Elle ne connaît que les blips : elle appelle chaque forme « blip ». Les 4 blips sont justes, les 4 blops sont faux."
            },
            "vi": {
              "label": "Nếu chỉ cho nó xem blip thì sao?",
              "question": "Nó sẽ đoán đúng bao nhiêu trong 8 hình?",
              "why": "Nó chỉ biết blip nên gọi mọi hình là blip. 4 blip đúng, còn 4 blop đều sai."
            }
          }
        },
        {
          "id": "one-of-each",
          "options": [
            {
              "id": "all-right",
              "correct": false,
              "text": "Yes, all 8",
              "translations": {
                "fr": {
                  "text": "Oui, les 8"
                },
                "vi": {
                  "text": "Có, cả 8"
                }
              }
            },
            {
              "id": "some-wrong",
              "correct": true,
              "text": "No, it gets some wrong",
              "translations": {
                "fr": {
                  "text": "Non, elle se trompe sur certaines"
                },
                "vi": {
                  "text": "Không, nó sai vài hình"
                }
              }
            },
            {
              "id": "all-wrong",
              "correct": false,
              "text": "It gets every one wrong",
              "translations": {
                "fr": {
                  "text": "Elle se trompe sur toutes"
                },
                "vi": {
                  "text": "Nó sai hết"
                }
              }
            }
          ],
          "state": {
            "mode": "train",
            "training": [
              "blip-tiny",
              "blop-giant"
            ],
            "tests": [
              [
                "blip-tiny",
                "blop-giant"
              ]
            ]
          },
          "label": "What if it sees just 1 tiny blip and 1 giant blop?",
          "question": "Will it sort all 8 new shapes right?",
          "why": "No. With one small blip and one big blop, it starts to think “small means blip, big means blop”. A big blip fools it. Varied examples teach the real pattern: spikes.",
          "translations": {
            "fr": {
              "label": "Et si elle ne voit qu’un minuscule blip et un blop géant ?",
              "question": "Va-t-elle bien trier les 8 nouvelles formes ?",
              "why": "Non. Avec un petit blip et un gros blop, elle croit que « petit = blip, gros = blop ». Un gros blip la trompe. Des exemples variés apprennent la vraie règle : les piquants."
            },
            "vi": {
              "label": "Nếu nó chỉ thấy 1 blip tí hon và 1 blop khổng lồ thì sao?",
              "question": "Nó có phân loại đúng cả 8 hình mới không?",
              "why": "Không. Với một blip nhỏ và một blop to, nó tưởng “nhỏ là blip, to là blop”. Một blip to sẽ lừa được nó. Ví dụ đa dạng mới dạy được quy luật thật: số gai."
            }
          }
        }
      ],
      "recall": [
        {
          "id": "how-learns",
          "options": [
            {
              "id": "examples",
              "correct": true,
              "text": "From examples",
              "translations": {
                "fr": {
                  "text": "Avec des exemples"
                },
                "vi": {
                  "text": "Từ ví dụ"
                }
              }
            },
            {
              "id": "sleeping",
              "correct": false,
              "text": "By sleeping",
              "translations": {
                "fr": {
                  "text": "En dormant"
                },
                "vi": {
                  "text": "Bằng cách ngủ"
                }
              }
            },
            {
              "id": "one-rule",
              "correct": false,
              "text": "From one rule a person writes",
              "translations": {
                "fr": {
                  "text": "Avec une seule règle écrite par une personne"
                },
                "vi": {
                  "text": "Từ một quy tắc do người viết"
                }
              }
            }
          ],
          "question": "How does a machine learning program learn?",
          "why": "It learns from examples with the right answers, and uses them on new things.",
          "translations": {
            "fr": {
              "question": "Comment apprend un programme d’apprentissage automatique ?",
              "why": "Il apprend avec des exemples dont on connaît la réponse, puis s’en sert pour de nouvelles choses."
            },
            "vi": {
              "question": "Chương trình học máy học bằng cách nào?",
              "why": "Nó học từ các ví dụ có sẵn đáp án, rồi dùng chúng cho những thứ mới."
            }
          }
        },
        {
          "id": "why-varied",
          "options": [
            {
              "id": "real-pattern",
              "correct": true,
              "text": "So it finds the real pattern",
              "translations": {
                "fr": {
                  "text": "Pour qu’elle trouve la vraie règle"
                },
                "vi": {
                  "text": "Để nó tìm ra quy luật thật"
                }
              }
            },
            {
              "id": "faster",
              "correct": false,
              "text": "So it runs faster",
              "translations": {
                "fr": {
                  "text": "Pour qu’elle aille plus vite"
                },
                "vi": {
                  "text": "Để nó chạy nhanh hơn"
                }
              }
            },
            {
              "id": "one-enough",
              "correct": false,
              "text": "There’s no need: one is enough",
              "translations": {
                "fr": {
                  "text": "Inutile : un seul suffit"
                },
                "vi": {
                  "text": "Không cần: một là đủ"
                }
              }
            }
          ],
          "question": "Why give a machine many different examples?",
          "why": "Different examples show what really matters (like spikes) and what doesn’t (like size).",
          "translations": {
            "fr": {
              "question": "Pourquoi donner à une machine beaucoup d’exemples différents ?",
              "why": "Des exemples différents montrent ce qui compte vraiment (les piquants) et ce qui ne compte pas (la taille)."
            },
            "vi": {
              "question": "Vì sao nên cho máy nhiều ví dụ khác nhau?",
              "why": "Các ví dụ khác nhau cho thấy điều gì thật sự quan trọng (số gai) và điều gì không (kích thước)."
            }
          }
        }
      ]
    },
    "translations": {
      "fr": {
        "title": "Apprendre avec des exemples",
        "summary": "Apprends à une machine à distinguer les blips des blops, puis teste-la sur des formes inconnues.",
        "hook": "Les blips et les blops sont des formes d’une planète inventée. La machine n’en a jamais vu. Sauras-tu lui apprendre ?",
        "big_idea": "L’apprentissage automatique, c’est apprendre avec des exemples. Tu montres des exemples avec la bonne réponse ; la machine compare chaque nouvelle chose avec ceux qu’elle connaît. Des exemples variés l’aident à trouver ce qui compte vraiment."
      },
      "vi": {
        "title": "Học từ ví dụ",
        "summary": "Dạy máy phân biệt blip và blop, rồi thử nó với những hình nó chưa thấy.",
        "hook": "Blip và blop là hình thù từ một hành tinh tưởng tượng. Máy chưa từng thấy chúng. Em dạy nó được không?",
        "big_idea": "Học máy là học từ ví dụ. Em cho máy xem ví dụ kèm đáp án đúng; máy so sánh mỗi thứ mới với các ví dụ nó biết. Ví dụ đa dạng giúp nó tìm ra quy luật thật sự quan trọng."
      }
    }
  },
  {
    "slug": "data-is-food",
    "number": 4,
    "title": "Data is food for AI",
    "summary": "Train a fruit sorter with 3 examples, then more. Watch the test score change.",
    "hook": "Our fruit sorter calls every apple a tomato! What is it missing?",
    "big_idea": "An AI is only as good as its data. Too few examples, or examples of only one kind, and it makes mistakes on anything new. More good, varied data makes it better.",
    "mode": "train",
    "minutes": 10,
    "activity": {
      "mode": "train",
      "classes": [
        {
          "id": "apple",
          "emoji": "🍎",
          "label": "Apple",
          "translations": {
            "fr": {
              "label": "Pomme"
            },
            "vi": {
              "label": "Táo"
            }
          }
        },
        {
          "id": "tomato",
          "emoji": "🍅",
          "label": "Tomato",
          "translations": {
            "fr": {
              "label": "Tomate"
            },
            "vi": {
              "label": "Cà chua"
            }
          }
        },
        {
          "id": "orange",
          "emoji": "🍊",
          "label": "Orange",
          "translations": {
            "fr": {
              "label": "Orange"
            },
            "vi": {
              "label": "Cam"
            }
          }
        }
      ],
      "examples": [
        {
          "id": "tomato-round",
          "emoji": "🍅",
          "answer": "tomato",
          "features": [
            9,
            1,
            2,
            8
          ],
          "label": "Round tomato with a green top",
          "translations": {
            "fr": {
              "label": "Tomate ronde avec sa queue verte"
            },
            "vi": {
              "label": "Cà chua tròn có cuống xanh"
            }
          }
        },
        {
          "id": "tomato-cherry",
          "emoji": "🍅",
          "answer": "tomato",
          "features": [
            10,
            1,
            1,
            7
          ],
          "label": "Cherry tomato",
          "translations": {
            "fr": {
              "label": "Tomate cerise"
            },
            "vi": {
              "label": "Cà chua bi"
            }
          }
        },
        {
          "id": "orange-big",
          "emoji": "🍊",
          "answer": "orange",
          "features": [
            2,
            9,
            1,
            1
          ],
          "label": "Big orange",
          "translations": {
            "fr": {
              "label": "Grosse orange"
            },
            "vi": {
              "label": "Quả cam to"
            }
          }
        },
        {
          "id": "apple-red",
          "emoji": "🍎",
          "answer": "apple",
          "features": [
            8,
            1,
            2,
            2
          ],
          "label": "Shiny red apple",
          "translations": {
            "fr": {
              "label": "Pomme rouge brillante"
            },
            "vi": {
              "label": "Táo đỏ bóng"
            }
          }
        },
        {
          "id": "apple-dark",
          "emoji": "🍎",
          "answer": "apple",
          "features": [
            10,
            0,
            1,
            1
          ],
          "label": "Dark red apple",
          "translations": {
            "fr": {
              "label": "Pomme rouge foncé"
            },
            "vi": {
              "label": "Táo đỏ thẫm"
            }
          }
        },
        {
          "id": "apple-green",
          "emoji": "🍏",
          "answer": "apple",
          "features": [
            1,
            1,
            9,
            2
          ],
          "label": "Green apple",
          "translations": {
            "fr": {
              "label": "Pomme verte"
            },
            "vi": {
              "label": "Táo xanh"
            }
          }
        },
        {
          "id": "apple-yellow",
          "emoji": "🍏",
          "answer": "apple",
          "features": [
            2,
            3,
            6,
            2
          ],
          "label": "Yellow-green apple",
          "translations": {
            "fr": {
              "label": "Pomme jaune-vert"
            },
            "vi": {
              "label": "Táo vàng xanh"
            }
          }
        },
        {
          "id": "apple-striped",
          "emoji": "🍎",
          "answer": "apple",
          "features": [
            6,
            3,
            4,
            2
          ],
          "label": "Red and green striped apple",
          "translations": {
            "fr": {
              "label": "Pomme striée rouge et verte"
            },
            "vi": {
              "label": "Táo sọc đỏ xanh"
            }
          }
        },
        {
          "id": "tomato-green",
          "emoji": "🍅",
          "answer": "tomato",
          "features": [
            2,
            1,
            9,
            8
          ],
          "label": "Green tomato",
          "translations": {
            "fr": {
              "label": "Tomate verte"
            },
            "vi": {
              "label": "Cà chua xanh"
            }
          }
        },
        {
          "id": "tomato-orange",
          "emoji": "🍅",
          "answer": "tomato",
          "features": [
            4,
            8,
            1,
            7
          ],
          "label": "Orange tomato",
          "translations": {
            "fr": {
              "label": "Tomate orange"
            },
            "vi": {
              "label": "Cà chua cam"
            }
          }
        },
        {
          "id": "orange-small",
          "emoji": "🍊",
          "answer": "orange",
          "features": [
            1,
            10,
            2,
            1
          ],
          "label": "Small mandarin",
          "translations": {
            "fr": {
              "label": "Petite mandarine"
            },
            "vi": {
              "label": "Quýt nhỏ"
            }
          }
        },
        {
          "id": "orange-leaf",
          "emoji": "🍊",
          "answer": "orange",
          "features": [
            1,
            8,
            3,
            5
          ],
          "label": "Orange with a leaf",
          "translations": {
            "fr": {
              "label": "Orange avec une feuille"
            },
            "vi": {
              "label": "Cam còn lá"
            }
          }
        }
      ],
      "tests": [
        {
          "id": "test-apple-1",
          "emoji": "🍎",
          "answer": "apple",
          "features": [
            9,
            1,
            1,
            1
          ],
          "label": "A red apple",
          "translations": {
            "fr": {
              "label": "Une pomme rouge"
            },
            "vi": {
              "label": "Một quả táo đỏ"
            }
          }
        },
        {
          "id": "test-apple-2",
          "emoji": "🍎",
          "answer": "apple",
          "features": [
            7,
            2,
            3,
            2
          ],
          "label": "A pinkish apple",
          "translations": {
            "fr": {
              "label": "Une pomme rosée"
            },
            "vi": {
              "label": "Một quả táo hồng"
            }
          }
        },
        {
          "id": "test-apple-3",
          "emoji": "🍏",
          "answer": "apple",
          "features": [
            1,
            2,
            8,
            2
          ],
          "label": "A green apple",
          "translations": {
            "fr": {
              "label": "Une pomme verte"
            },
            "vi": {
              "label": "Một quả táo xanh"
            }
          }
        },
        {
          "id": "test-apple-4",
          "emoji": "🍏",
          "answer": "apple",
          "features": [
            3,
            3,
            6,
            1
          ],
          "label": "A yellow apple",
          "translations": {
            "fr": {
              "label": "Une pomme jaune"
            },
            "vi": {
              "label": "Một quả táo vàng"
            }
          }
        },
        {
          "id": "test-tomato-1",
          "emoji": "🍅",
          "answer": "tomato",
          "features": [
            9,
            1,
            1,
            8
          ],
          "label": "A tomato on the vine",
          "translations": {
            "fr": {
              "label": "Une tomate en grappe"
            },
            "vi": {
              "label": "Một quả cà chua còn cành"
            }
          }
        },
        {
          "id": "test-tomato-2",
          "emoji": "🍅",
          "answer": "tomato",
          "features": [
            10,
            2,
            2,
            7
          ],
          "label": "A big red tomato",
          "translations": {
            "fr": {
              "label": "Une grosse tomate rouge"
            },
            "vi": {
              "label": "Một quả cà chua đỏ to"
            }
          }
        },
        {
          "id": "test-tomato-3",
          "emoji": "🍅",
          "answer": "tomato",
          "features": [
            3,
            1,
            8,
            7
          ],
          "label": "An unripe green tomato",
          "translations": {
            "fr": {
              "label": "Une tomate verte pas mûre"
            },
            "vi": {
              "label": "Một quả cà chua xanh còn non"
            }
          }
        },
        {
          "id": "test-orange-1",
          "emoji": "🍊",
          "answer": "orange",
          "features": [
            2,
            9,
            2,
            1
          ],
          "label": "An orange",
          "translations": {
            "fr": {
              "label": "Une orange"
            },
            "vi": {
              "label": "Một quả cam"
            }
          }
        },
        {
          "id": "test-orange-2",
          "emoji": "🍊",
          "answer": "orange",
          "features": [
            1,
            10,
            1,
            2
          ],
          "label": "A clementine",
          "translations": {
            "fr": {
              "label": "Une clémentine"
            },
            "vi": {
              "label": "Một quả quýt"
            }
          }
        },
        {
          "id": "test-orange-3",
          "emoji": "🍊",
          "answer": "orange",
          "features": [
            2,
            8,
            3,
            4
          ],
          "label": "An orange with a stalk",
          "translations": {
            "fr": {
              "label": "Une orange avec sa tige"
            },
            "vi": {
              "label": "Một quả cam còn cuống"
            }
          }
        }
      ],
      "start": [
        "tomato-round",
        "tomato-cherry",
        "orange-big"
      ],
      "target": 8
    },
    "learning": {
      "prediction": {
        "id": "three-enough",
        "options": [
          {
            "id": "enough",
            "correct": false,
            "text": "Yes, it will get almost all right",
            "translations": {
              "fr": {
                "text": "Oui, presque tout sera juste"
              },
              "vi": {
                "text": "Có, nó sẽ đúng gần hết"
              }
            }
          },
          {
            "id": "not-enough",
            "correct": true,
            "text": "No, it will get many wrong",
            "translations": {
              "fr": {
                "text": "Non, il se trompera souvent"
              },
              "vi": {
                "text": "Không, nó sẽ sai nhiều"
              }
            }
          },
          {
            "id": "refuses",
            "correct": false,
            "text": "It will refuse to answer",
            "translations": {
              "fr": {
                "text": "Il refusera de répondre"
              },
              "vi": {
                "text": "Nó sẽ không chịu trả lời"
              }
            }
          }
        ],
        "question": "The sorter has only 3 examples. Will that be enough?",
        "why": "Three examples is too little food. The machine has never seen an apple, so it can only call apples tomatoes or oranges.",
        "translations": {
          "fr": {
            "question": "Le trieur n’a que 3 exemples. Est-ce que ça suffira ?",
            "why": "Trois exemples, c’est trop peu de nourriture. La machine n’a jamais vu de pomme : elle ne peut appeler les pommes que tomates ou oranges."
          },
          "vi": {
            "question": "Máy phân loại chỉ có 3 ví dụ. Như vậy có đủ không?",
            "why": "Ba ví dụ là quá ít “thức ăn”. Máy chưa từng thấy táo nên nó chỉ có thể gọi táo là cà chua hoặc cam."
          }
        }
      },
      "what_ifs": [
        {
          "id": "only-red-apples",
          "options": [
            {
              "id": "all-ten",
              "correct": false,
              "text": "All 10",
              "translations": {
                "fr": {
                  "text": "Les 10"
                },
                "vi": {
                  "text": "Cả 10"
                }
              }
            },
            {
              "id": "four",
              "correct": true,
              "text": "4 of 10",
              "translations": {
                "fr": {
                  "text": "4 sur 10"
                },
                "vi": {
                  "text": "4 trên 10"
                }
              }
            },
            {
              "id": "zero",
              "correct": false,
              "text": "0 of 10",
              "translations": {
                "fr": {
                  "text": "0 sur 10"
                },
                "vi": {
                  "text": "0 trên 10"
                }
              }
            }
          ],
          "state": {
            "mode": "train",
            "training": [
              "apple-red",
              "apple-dark"
            ],
            "tests": [
              [
                "apple-red",
                "apple-dark"
              ]
            ]
          },
          "label": "What if every example is a red apple?",
          "question": "How many of the 10 fruits will it get right?",
          "why": "It knows only one kind of fruit, so it calls every fruit an apple. Only the 4 apples are right.",
          "translations": {
            "fr": {
              "label": "Et si tous les exemples sont des pommes rouges ?",
              "question": "Combien des 10 fruits aura-t-il juste ?",
              "why": "Il ne connaît qu’un seul fruit : il appelle chaque fruit « pomme ». Seules les 4 pommes sont justes."
            },
            "vi": {
              "label": "Nếu mọi ví dụ đều là táo đỏ thì sao?",
              "question": "Nó sẽ đoán đúng bao nhiêu trong 10 quả?",
              "why": "Nó chỉ biết một loại quả nên gọi mọi quả là táo. Chỉ có 4 quả táo là đúng."
            }
          }
        },
        {
          "id": "all-examples",
          "options": [
            {
              "id": "goes-up",
              "correct": true,
              "text": "It goes up",
              "translations": {
                "fr": {
                  "text": "Il monte"
                },
                "vi": {
                  "text": "Điểm tăng"
                }
              }
            },
            {
              "id": "goes-down",
              "correct": false,
              "text": "It goes down",
              "translations": {
                "fr": {
                  "text": "Il baisse"
                },
                "vi": {
                  "text": "Điểm giảm"
                }
              }
            },
            {
              "id": "same",
              "correct": false,
              "text": "It stays the same",
              "translations": {
                "fr": {
                  "text": "Il reste pareil"
                },
                "vi": {
                  "text": "Điểm giữ nguyên"
                }
              }
            }
          ],
          "state": {
            "mode": "train",
            "training": [
              "tomato-round",
              "tomato-cherry",
              "orange-big",
              "apple-red",
              "apple-dark",
              "apple-green",
              "apple-yellow",
              "apple-striped",
              "tomato-green",
              "tomato-orange",
              "orange-small",
              "orange-leaf"
            ],
            "tests": [
              [
                "tomato-round",
                "tomato-cherry",
                "orange-big",
                "apple-red",
                "apple-dark",
                "apple-green",
                "apple-yellow",
                "apple-striped",
                "tomato-green",
                "tomato-orange",
                "orange-small",
                "orange-leaf"
              ]
            ]
          },
          "label": "What if we give it all 12 examples?",
          "question": "What happens to the score?",
          "why": "More varied examples are better food: it has now seen red, green and yellow apples, so it sorts every fruit right.",
          "translations": {
            "fr": {
              "label": "Et si on lui donne les 12 exemples ?",
              "question": "Que devient le score ?",
              "why": "Des exemples plus variés sont une meilleure nourriture : il a vu des pommes rouges, vertes et jaunes, et trie chaque fruit correctement."
            },
            "vi": {
              "label": "Nếu cho nó cả 12 ví dụ thì sao?",
              "question": "Điểm số sẽ thế nào?",
              "why": "Ví dụ đa dạng hơn là “thức ăn” tốt hơn: nó đã thấy táo đỏ, xanh và vàng nên phân loại đúng mọi quả."
            }
          }
        }
      ],
      "recall": [
        {
          "id": "why-tomato",
          "options": [
            {
              "id": "never-seen",
              "correct": true,
              "text": "It had never seen an apple",
              "translations": {
                "fr": {
                  "text": "Il n’avait jamais vu de pomme"
                },
                "vi": {
                  "text": "Nó chưa từng thấy táo"
                }
              }
            },
            {
              "id": "same-fruit",
              "correct": false,
              "text": "Apples really are tomatoes",
              "translations": {
                "fr": {
                  "text": "Les pommes sont vraiment des tomates"
                },
                "vi": {
                  "text": "Táo thật ra là cà chua"
                }
              }
            },
            {
              "id": "broken",
              "correct": false,
              "text": "Its screen was broken",
              "translations": {
                "fr": {
                  "text": "Son écran était cassé"
                },
                "vi": {
                  "text": "Màn hình của nó bị hỏng"
                }
              }
            }
          ],
          "question": "Why did the sorter call apples tomatoes at first?",
          "why": "It had never seen an apple. A model can only use the examples it was given.",
          "translations": {
            "fr": {
              "question": "Pourquoi le trieur appelait-il les pommes des tomates au début ?",
              "why": "Il n’avait jamais vu de pomme. Un modèle ne peut utiliser que les exemples qu’on lui a donnés."
            },
            "vi": {
              "question": "Vì sao lúc đầu máy gọi táo là cà chua?",
              "why": "Nó chưa từng thấy táo. Mô hình chỉ dùng được những ví dụ nó được cho."
            }
          }
        },
        {
          "id": "get-better",
          "options": [
            {
              "id": "more-examples",
              "correct": true,
              "text": "More good, varied examples",
              "translations": {
                "fr": {
                  "text": "Plus de bons exemples variés"
                },
                "vi": {
                  "text": "Thêm ví dụ tốt và đa dạng"
                }
              }
            },
            {
              "id": "bigger-screen",
              "correct": false,
              "text": "A bigger screen",
              "translations": {
                "fr": {
                  "text": "Un plus grand écran"
                },
                "vi": {
                  "text": "Màn hình to hơn"
                }
              }
            },
            {
              "id": "faster-internet",
              "correct": false,
              "text": "Faster internet",
              "translations": {
                "fr": {
                  "text": "Un Internet plus rapide"
                },
                "vi": {
                  "text": "Mạng nhanh hơn"
                }
              }
            }
          ],
          "question": "What does an AI need to get better at a task?",
          "why": "More good, varied examples. Data is the food an AI learns from.",
          "translations": {
            "fr": {
              "question": "De quoi une IA a-t-elle besoin pour progresser ?",
              "why": "Plus de bons exemples, variés. Les données sont la nourriture dont l’IA apprend."
            },
            "vi": {
              "question": "AI cần gì để làm tốt hơn một việc?",
              "why": "Thêm nhiều ví dụ tốt và đa dạng. Dữ liệu là thức ăn để AI học."
            }
          }
        }
      ]
    },
    "translations": {
      "fr": {
        "title": "Les données nourrissent l’IA",
        "summary": "Entraîne un trieur de fruits avec 3 exemples, puis davantage. Regarde le score changer.",
        "hook": "Notre trieur de fruits appelle chaque pomme une tomate ! Que lui manque-t-il ?",
        "big_idea": "Une IA ne vaut que ce que valent ses données. Trop peu d’exemples, ou d’une seule sorte, et elle se trompe sur tout ce qui est nouveau. Des données nombreuses et variées la rendent meilleure."
      },
      "vi": {
        "title": "Dữ liệu là thức ăn của AI",
        "summary": "Huấn luyện máy phân loại quả với 3 ví dụ, rồi nhiều hơn. Xem điểm thay đổi.",
        "hook": "Máy phân loại quả của chúng ta gọi mọi quả táo là cà chua! Nó thiếu gì?",
        "big_idea": "AI chỉ giỏi bằng dữ liệu của nó. Quá ít ví dụ, hay ví dụ chỉ một loại, nó sẽ sai với mọi thứ mới. Dữ liệu tốt và đa dạng giúp nó giỏi hơn."
      }
    }
  },
  {
    "slug": "when-ai-gets-it-wrong",
    "number": 5,
    "title": "When AI gets it wrong",
    "summary": "Train a pet sorter on a lopsided set of photos, watch it fail on black cats, then fix the data.",
    "hook": "Our pet app is sure that every black cat is a dog. Is the app broken, or is something else wrong?",
    "big_idea": "AI learns whatever patterns are in its data, even unfair ones. If some groups are missing from the examples, it will be wrong about them. This is called bias, and the fix is better, fairer data.",
    "mode": "train",
    "minutes": 10,
    "activity": {
      "mode": "train",
      "classes": [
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
        },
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
        }
      ],
      "examples": [
        {
          "id": "cat-orange-1",
          "emoji": "🐈",
          "answer": "cat",
          "features": [
            4,
            9,
            3,
            2
          ],
          "label": "Orange cat",
          "translations": {
            "fr": {
              "label": "Chat roux"
            },
            "vi": {
              "label": "Mèo cam"
            }
          }
        },
        {
          "id": "cat-orange-2",
          "emoji": "🐈",
          "answer": "cat",
          "features": [
            5,
            8,
            4,
            2
          ],
          "label": "Fluffy orange cat",
          "translations": {
            "fr": {
              "label": "Chat roux tout doux"
            },
            "vi": {
              "label": "Mèo cam lông xù"
            }
          }
        },
        {
          "id": "cat-orange-3",
          "emoji": "🐈",
          "answer": "cat",
          "features": [
            3,
            9,
            3,
            3
          ],
          "label": "Orange kitten",
          "translations": {
            "fr": {
              "label": "Chaton roux"
            },
            "vi": {
              "label": "Mèo cam con"
            }
          }
        },
        {
          "id": "dog-black-1",
          "emoji": "🐕",
          "answer": "dog",
          "features": [
            18,
            3,
            6,
            7
          ],
          "label": "Black dog",
          "translations": {
            "fr": {
              "label": "Chien noir"
            },
            "vi": {
              "label": "Chó đen"
            }
          }
        },
        {
          "id": "dog-black-2",
          "emoji": "🐕",
          "answer": "dog",
          "features": [
            19,
            4,
            7,
            6
          ],
          "label": "Big black dog",
          "translations": {
            "fr": {
              "label": "Grand chien noir"
            },
            "vi": {
              "label": "Chó đen to"
            }
          }
        },
        {
          "id": "dog-brown",
          "emoji": "🐕",
          "answer": "dog",
          "features": [
            10,
            3,
            7,
            8
          ],
          "label": "Brown dog",
          "translations": {
            "fr": {
              "label": "Chien marron"
            },
            "vi": {
              "label": "Chó nâu"
            }
          }
        },
        {
          "id": "cat-black-1",
          "emoji": "🐈‍⬛",
          "answer": "cat",
          "features": [
            18,
            9,
            3,
            2
          ],
          "label": "Black cat",
          "translations": {
            "fr": {
              "label": "Chat noir"
            },
            "vi": {
              "label": "Mèo đen"
            }
          }
        },
        {
          "id": "cat-black-2",
          "emoji": "🐈‍⬛",
          "answer": "cat",
          "features": [
            17,
            8,
            4,
            3
          ],
          "label": "Black kitten",
          "translations": {
            "fr": {
              "label": "Chaton noir"
            },
            "vi": {
              "label": "Mèo đen con"
            }
          }
        },
        {
          "id": "cat-white",
          "emoji": "🐈",
          "answer": "cat",
          "features": [
            0,
            9,
            3,
            2
          ],
          "label": "White cat",
          "translations": {
            "fr": {
              "label": "Chat blanc"
            },
            "vi": {
              "label": "Mèo trắng"
            }
          }
        },
        {
          "id": "dog-white",
          "emoji": "🐕",
          "answer": "dog",
          "features": [
            1,
            4,
            6,
            7
          ],
          "label": "White dog",
          "translations": {
            "fr": {
              "label": "Chien blanc"
            },
            "vi": {
              "label": "Chó trắng"
            }
          }
        }
      ],
      "tests": [
        {
          "id": "test-cat-orange",
          "emoji": "🐈",
          "answer": "cat",
          "features": [
            4,
            8,
            3,
            2
          ],
          "label": "An orange cat",
          "translations": {
            "fr": {
              "label": "Un chat roux"
            },
            "vi": {
              "label": "Một con mèo cam"
            }
          }
        },
        {
          "id": "test-cat-black-1",
          "emoji": "🐈‍⬛",
          "answer": "cat",
          "features": [
            18,
            9,
            4,
            2
          ],
          "label": "A black cat",
          "translations": {
            "fr": {
              "label": "Un chat noir"
            },
            "vi": {
              "label": "Một con mèo đen"
            }
          }
        },
        {
          "id": "test-cat-black-2",
          "emoji": "🐈‍⬛",
          "answer": "cat",
          "features": [
            19,
            8,
            3,
            3
          ],
          "label": "A black cat on a wall",
          "translations": {
            "fr": {
              "label": "Un chat noir sur un mur"
            },
            "vi": {
              "label": "Một con mèo đen trên tường"
            }
          }
        },
        {
          "id": "test-cat-white",
          "emoji": "🐈",
          "answer": "cat",
          "features": [
            1,
            9,
            3,
            2
          ],
          "label": "A white cat",
          "translations": {
            "fr": {
              "label": "Un chat blanc"
            },
            "vi": {
              "label": "Một con mèo trắng"
            }
          }
        },
        {
          "id": "test-dog-brown",
          "emoji": "🐕",
          "answer": "dog",
          "features": [
            11,
            4,
            6,
            7
          ],
          "label": "A brown dog",
          "translations": {
            "fr": {
              "label": "Un chien marron"
            },
            "vi": {
              "label": "Một con chó nâu"
            }
          }
        },
        {
          "id": "test-dog-black",
          "emoji": "🐕",
          "answer": "dog",
          "features": [
            18,
            4,
            6,
            8
          ],
          "label": "A black dog",
          "translations": {
            "fr": {
              "label": "Un chien noir"
            },
            "vi": {
              "label": "Một con chó đen"
            }
          }
        }
      ],
      "start": [
        "cat-orange-1",
        "cat-orange-2",
        "cat-orange-3",
        "dog-black-1",
        "dog-black-2",
        "dog-brown"
      ],
      "target": 6
    },
    "learning": {
      "prediction": {
        "id": "black-cat",
        "options": [
          {
            "id": "cat",
            "correct": false,
            "text": "Cat",
            "translations": {
              "fr": {
                "text": "Chat"
              },
              "vi": {
                "text": "Mèo"
              }
            }
          },
          {
            "id": "dog",
            "correct": true,
            "text": "Dog",
            "translations": {
              "fr": {
                "text": "Chien"
              },
              "vi": {
                "text": "Chó"
              }
            }
          },
          {
            "id": "no-colours",
            "correct": false,
            "text": "Nothing: it can’t see colours",
            "translations": {
              "fr": {
                "text": "Rien : il ne voit pas les couleurs"
              },
              "vi": {
                "text": "Không nói gì: nó không thấy màu"
              }
            }
          }
        ],
        "question": "It was trained with orange cats and dark dogs. What will it say about a black cat?",
        "why": "Every dark animal it saw was a dog, so it learned “dark means dog”. That’s bias: the training data didn’t show every kind of cat.",
        "translations": {
          "fr": {
            "question": "On l’a entraîné avec des chats roux et des chiens foncés. Que dira-t-il d’un chat noir ?",
            "why": "Tous les animaux foncés qu’il a vus étaient des chiens : il a appris « foncé = chien ». C’est un biais : les données ne montraient pas toutes les sortes de chats."
          },
          "vi": {
            "question": "Máy được huấn luyện với mèo cam và chó màu tối. Nó sẽ nói gì về một con mèo đen?",
            "why": "Mọi con vật màu tối nó từng thấy đều là chó, nên nó học “màu tối là chó”. Đó là thiên lệch: dữ liệu huấn luyện không có đủ các loại mèo."
          }
        }
      },
      "what_ifs": [
        {
          "id": "one-black-cat",
          "options": [
            {
              "id": "fixed",
              "correct": true,
              "text": "Yes, they are right now",
              "translations": {
                "fr": {
                  "text": "Oui, ils sont justes"
                },
                "vi": {
                  "text": "Có, giờ thì đúng"
                }
              }
            },
            {
              "id": "still-wrong",
              "correct": false,
              "text": "No, still called dogs",
              "translations": {
                "fr": {
                  "text": "Non, encore appelés chiens"
                },
                "vi": {
                  "text": "Không, vẫn bị gọi là chó"
                }
              }
            },
            {
              "id": "all-cats",
              "correct": false,
              "text": "Now everything is a cat",
              "translations": {
                "fr": {
                  "text": "Maintenant tout est un chat"
                },
                "vi": {
                  "text": "Giờ cái gì cũng là mèo"
                }
              }
            }
          ],
          "state": {
            "mode": "train",
            "training": [
              "cat-orange-1",
              "cat-orange-2",
              "cat-orange-3",
              "dog-black-1",
              "dog-black-2",
              "dog-brown",
              "cat-black-1"
            ],
            "tests": [
              [
                "cat-orange-1",
                "cat-orange-2",
                "cat-orange-3",
                "dog-black-1",
                "dog-black-2",
                "dog-brown",
                "cat-black-1"
              ]
            ]
          },
          "label": "What if we add just one black cat?",
          "question": "Will the black cats be right now?",
          "why": "Yes. One good example of the missing group already fixes it here. Real AI needs many such examples, from every group.",
          "translations": {
            "fr": {
              "label": "Et si on ajoute un seul chat noir ?",
              "question": "Les chats noirs seront-ils justes maintenant ?",
              "why": "Oui. Ici, un seul bon exemple du groupe oublié suffit déjà. Une vraie IA a besoin de beaucoup d’exemples de chaque groupe."
            },
            "vi": {
              "label": "Nếu thêm chỉ một con mèo đen thì sao?",
              "question": "Giờ thì mèo đen có được đoán đúng không?",
              "why": "Có. Ở đây chỉ một ví dụ tốt của nhóm bị thiếu đã đủ sửa lỗi. AI thật cần rất nhiều ví dụ như vậy, từ mọi nhóm."
            }
          }
        },
        {
          "id": "only-white-dog",
          "options": [
            {
              "id": "cats",
              "correct": false,
              "text": "Cats, of course",
              "translations": {
                "fr": {
                  "text": "Des chats, bien sûr"
                },
                "vi": {
                  "text": "Tất nhiên là mèo"
                }
              }
            },
            {
              "id": "dogs",
              "correct": true,
              "text": "Dogs",
              "translations": {
                "fr": {
                  "text": "Des chiens"
                },
                "vi": {
                  "text": "Là chó"
                }
              }
            },
            {
              "id": "cant-tell",
              "correct": false,
              "text": "It refuses to say",
              "translations": {
                "fr": {
                  "text": "Il refuse de répondre"
                },
                "vi": {
                  "text": "Nó không chịu nói"
                }
              }
            }
          ],
          "state": {
            "mode": "train",
            "training": [
              "cat-black-1",
              "cat-black-2",
              "dog-white"
            ],
            "tests": [
              [
                "cat-black-1",
                "cat-black-2",
                "dog-white"
              ]
            ]
          },
          "label": "What if the only dog it sees is white, and every cat is dark?",
          "question": "What will it say about the orange and white cats?",
          "why": "It now learned “light means dog”, so the light cats are called dogs. The bias flipped because the data flipped.",
          "translations": {
            "fr": {
              "label": "Et si le seul chien est blanc, et tous les chats foncés ?",
              "question": "Que dira-t-il des chats roux et blancs ?",
              "why": "Il a appris « clair = chien » : les chats clairs sont appelés chiens. Le biais s’est inversé car les données se sont inversées."
            },
            "vi": {
              "label": "Nếu con chó duy nhất là chó trắng, còn mèo đều màu tối thì sao?",
              "question": "Nó sẽ nói gì về mèo cam và mèo trắng?",
              "why": "Giờ nó học “màu sáng là chó”, nên mèo màu sáng bị gọi là chó. Thiên lệch đảo ngược vì dữ liệu đảo ngược."
            }
          }
        }
      ],
      "recall": [
        {
          "id": "what-bias",
          "options": [
            {
              "id": "left-out",
              "correct": true,
              "text": "Data leaves some cases out, so the AI is wrong about them",
              "translations": {
                "fr": {
                  "text": "Les données oublient des cas, alors l’IA se trompe sur eux"
                },
                "vi": {
                  "text": "Dữ liệu bỏ sót vài trường hợp nên AI sai về chúng"
                }
              }
            },
            {
              "id": "slow",
              "correct": false,
              "text": "The AI is too slow",
              "translations": {
                "fr": {
                  "text": "L’IA est trop lente"
                },
                "vi": {
                  "text": "AI chạy quá chậm"
                }
              }
            },
            {
              "id": "switched-off",
              "correct": false,
              "text": "The AI is switched off",
              "translations": {
                "fr": {
                  "text": "L’IA est éteinte"
                },
                "vi": {
                  "text": "AI bị tắt"
                }
              }
            }
          ],
          "question": "What is bias in AI?",
          "why": "When training data leaves some groups out or shows them too little, the AI is wrong or unfair about them.",
          "translations": {
            "fr": {
              "question": "Qu’est-ce qu’un biais en IA ?",
              "why": "Quand les données oublient des groupes ou les montrent trop peu, l’IA se trompe ou est injuste envers eux."
            },
            "vi": {
              "question": "Thiên lệch trong AI là gì?",
              "why": "Khi dữ liệu huấn luyện bỏ sót hoặc có quá ít một số nhóm, AI sẽ sai hoặc bất công với họ."
            }
          }
        },
        {
          "id": "fix-bias",
          "options": [
            {
              "id": "every-kind",
              "correct": true,
              "text": "Train it with examples of every kind",
              "translations": {
                "fr": {
                  "text": "L’entraîner avec des exemples de chaque sorte"
                },
                "vi": {
                  "text": "Huấn luyện với ví dụ của mọi loại"
                }
              }
            },
            {
              "id": "brighter",
              "correct": false,
              "text": "Make the screen brighter",
              "translations": {
                "fr": {
                  "text": "Rendre l’écran plus lumineux"
                },
                "vi": {
                  "text": "Làm màn hình sáng hơn"
                }
              }
            },
            {
              "id": "fewer",
              "correct": false,
              "text": "Use fewer examples",
              "translations": {
                "fr": {
                  "text": "Utiliser moins d’exemples"
                },
                "vi": {
                  "text": "Dùng ít ví dụ hơn"
                }
              }
            }
          ],
          "question": "How can you fix a model that is biased?",
          "why": "Train it with fair examples of every kind, then test it on every kind too.",
          "translations": {
            "fr": {
              "question": "Comment corriger un modèle biaisé ?",
              "why": "Entraîne-le avec des exemples justes de chaque sorte, puis teste-le aussi sur chaque sorte."
            },
            "vi": {
              "question": "Làm sao sửa một mô hình bị thiên lệch?",
              "why": "Huấn luyện nó với ví dụ công bằng của mọi loại, rồi kiểm tra nó với mọi loại."
            }
          }
        }
      ]
    },
    "translations": {
      "fr": {
        "title": "Quand l’IA se trompe",
        "summary": "Entraîne un trieur d’animaux sur des photos déséquilibrées, vois-le rater les chats noirs, puis corrige les données.",
        "hook": "Notre appli d’animaux est sûre que chaque chat noir est un chien. L’appli est-elle cassée, ou est-ce autre chose ?",
        "big_idea": "L’IA apprend toutes les régularités de ses données, même injustes. Si des groupes manquent dans les exemples, elle se trompera sur eux. C’est un biais, et on le corrige avec des données meilleures et plus justes."
      },
      "vi": {
        "title": "Khi AI đoán sai",
        "summary": "Huấn luyện máy phân loại thú cưng với bộ ảnh lệch, xem nó sai với mèo đen, rồi sửa dữ liệu.",
        "hook": "Ứng dụng thú cưng chắc chắn mọi con mèo đen là chó. Ứng dụng bị hỏng, hay có gì khác sai?",
        "big_idea": "AI học mọi quy luật có trong dữ liệu, kể cả quy luật bất công. Nếu thiếu một số nhóm trong ví dụ, nó sẽ sai về họ. Đó là thiên lệch, và cách sửa là dữ liệu tốt hơn, công bằng hơn."
      }
    }
  },
  {
    "slug": "patterns-everywhere",
    "number": 6,
    "title": "Patterns everywhere",
    "summary": "Paint a picture from 0s and 1s and see how a computer “sees” images as numbers.",
    "hook": "Your phone knows there’s a face in a photo, but it has no eyes. So what is it looking at?",
    "big_idea": "To a computer, a picture is a grid of numbers, one for each pixel. AI finds patterns in those numbers, like edges, shapes and faces, even when the exact numbers change.",
    "mode": "pixels",
    "minutes": 8,
    "activity": {
      "mode": "pixels",
      "width": 8,
      "height": 8,
      "target": "0110011011111111111111111111111101111110001111000001100000000000"
    },
    "learning": {
      "prediction": {
        "id": "what-is-picture",
        "options": [
          {
            "id": "numbers",
            "correct": true,
            "text": "A grid of numbers",
            "translations": {
              "fr": {
                "text": "Une grille de nombres"
              },
              "vi": {
                "text": "Một lưới các con số"
              }
            }
          },
          {
            "id": "painting",
            "correct": false,
            "text": "A tiny painting inside the chip",
            "translations": {
              "fr": {
                "text": "Une minuscule peinture dans la puce"
              },
              "vi": {
                "text": "Một bức tranh tí hon trong con chip"
              }
            }
          },
          {
            "id": "words",
            "correct": false,
            "text": "A list of words",
            "translations": {
              "fr": {
                "text": "Une liste de mots"
              },
              "vi": {
                "text": "Một danh sách chữ"
              }
            }
          }
        ],
        "question": "To a computer, what is a picture?",
        "why": "Each pixel is stored as a number. AI looks for patterns in those numbers, like the shape of a heart.",
        "translations": {
          "fr": {
            "question": "Pour un ordinateur, qu’est-ce qu’une image ?",
            "why": "Chaque pixel est rangé sous forme de nombre. L’IA cherche des régularités dans ces nombres, comme la forme d’un cœur."
          },
          "vi": {
            "question": "Với máy tính, một bức ảnh là gì?",
            "why": "Mỗi điểm ảnh được lưu thành một con số. AI tìm quy luật trong các con số đó, như hình trái tim."
          }
        }
      },
      "what_ifs": [
        {
          "id": "flip",
          "options": [
            {
              "id": "same",
              "correct": false,
              "text": "The same heart",
              "translations": {
                "fr": {
                  "text": "Le même cœur"
                },
                "vi": {
                  "text": "Vẫn trái tim cũ"
                }
              }
            },
            {
              "id": "hole",
              "correct": true,
              "text": "A heart-shaped hole",
              "translations": {
                "fr": {
                  "text": "Un trou en forme de cœur"
                },
                "vi": {
                  "text": "Một lỗ hình trái tim"
                }
              }
            },
            {
              "id": "nothing",
              "correct": false,
              "text": "Nothing at all",
              "translations": {
                "fr": {
                  "text": "Rien du tout"
                },
                "vi": {
                  "text": "Không có gì"
                }
              }
            }
          ],
          "state": {
            "mode": "pixels",
            "grid": "1001100100000000000000000000000010000001110000111110011111111111",
            "checks": []
          },
          "label": "What if every 0 becomes 1 and every 1 becomes 0?",
          "question": "What picture will you see?",
          "why": "You see a heart-shaped hole. Changing the numbers changes the picture: the picture IS the numbers.",
          "translations": {
            "fr": {
              "label": "Et si chaque 0 devient 1 et chaque 1 devient 0 ?",
              "question": "Quelle image verras-tu ?",
              "why": "Tu vois un trou en forme de cœur. Changer les nombres change l’image : l’image, ce sont les nombres."
            },
            "vi": {
              "label": "Nếu mọi số 0 thành 1 và mọi số 1 thành 0 thì sao?",
              "question": "Em sẽ thấy hình gì?",
              "why": "Em thấy một lỗ hình trái tim. Đổi con số là đổi bức ảnh: bức ảnh CHÍNH LÀ các con số."
            }
          }
        },
        {
          "id": "move-down",
          "options": [
            {
              "id": "numbers-change",
              "correct": true,
              "text": "The numbers change, but the shape is the same",
              "translations": {
                "fr": {
                  "text": "Les nombres changent, mais la forme reste la même"
                },
                "vi": {
                  "text": "Con số đổi, nhưng hình vẫn vậy"
                }
              }
            },
            {
              "id": "new-shape",
              "correct": false,
              "text": "It becomes a different shape",
              "translations": {
                "fr": {
                  "text": "Ça devient une autre forme"
                },
                "vi": {
                  "text": "Nó thành một hình khác"
                }
              }
            },
            {
              "id": "nothing-changes",
              "correct": false,
              "text": "The numbers stay exactly the same",
              "translations": {
                "fr": {
                  "text": "Les nombres restent exactement pareils"
                },
                "vi": {
                  "text": "Các con số giữ nguyên y hệt"
                }
              }
            }
          ],
          "state": {
            "mode": "pixels",
            "grid": "0000000001100110111111111111111111111111011111100011110000011000",
            "checks": []
          },
          "label": "What if we move the heart one row down?",
          "question": "What changes for the computer?",
          "why": "Almost every number changes, but it’s the same shape. That’s why AI must learn patterns, not exact numbers.",
          "translations": {
            "fr": {
              "label": "Et si on descend le cœur d’une ligne ?",
              "question": "Qu’est-ce qui change pour l’ordinateur ?",
              "why": "Presque tous les nombres changent, mais c’est la même forme. C’est pour ça que l’IA doit apprendre des formes, pas des nombres exacts."
            },
            "vi": {
              "label": "Nếu dời trái tim xuống một hàng thì sao?",
              "question": "Với máy tính, điều gì thay đổi?",
              "why": "Gần như mọi con số đều đổi, nhưng vẫn là hình cũ. Vì vậy AI phải học quy luật, không phải con số chính xác."
            }
          }
        }
      ],
      "recall": [
        {
          "id": "stores-picture",
          "options": [
            {
              "id": "grid",
              "correct": true,
              "text": "As a grid of 0s and 1s",
              "translations": {
                "fr": {
                  "text": "Une grille de 0 et de 1"
                },
                "vi": {
                  "text": "Một lưới số 0 và 1"
                }
              }
            },
            {
              "id": "colour-names",
              "correct": false,
              "text": "As a list of colour names",
              "translations": {
                "fr": {
                  "text": "Une liste de noms de couleurs"
                },
                "vi": {
                  "text": "Một danh sách tên màu"
                }
              }
            },
            {
              "id": "cant",
              "correct": false,
              "text": "It can’t store pictures",
              "translations": {
                "fr": {
                  "text": "Il ne peut pas"
                },
                "vi": {
                  "text": "Nó không lưu được ảnh"
                }
              }
            }
          ],
          "question": "How does a computer store a black-and-white picture?",
          "why": "As a grid of numbers: here, 1 for a filled pixel and 0 for an empty one.",
          "translations": {
            "fr": {
              "question": "Comment un ordinateur range-t-il une image en noir et blanc ?",
              "why": "Comme une grille de nombres : ici, 1 pour un pixel plein et 0 pour un pixel vide."
            },
            "vi": {
              "question": "Máy tính lưu một bức ảnh đen trắng như thế nào?",
              "why": "Thành một lưới số: ở đây 1 là điểm ảnh tô màu, 0 là điểm ảnh trống."
            }
          }
        },
        {
          "id": "patterns-not-numbers",
          "options": [
            {
              "id": "same-shape",
              "correct": true,
              "text": "The same shape can be different numbers",
              "translations": {
                "fr": {
                  "text": "Une même forme peut avoir des nombres différents"
                },
                "vi": {
                  "text": "Cùng một hình có thể là các số khác nhau"
                }
              }
            },
            {
              "id": "boring",
              "correct": false,
              "text": "Numbers are boring",
              "translations": {
                "fr": {
                  "text": "Les nombres sont ennuyeux"
                },
                "vi": {
                  "text": "Con số thì chán"
                }
              }
            },
            {
              "id": "cant-read",
              "correct": false,
              "text": "It can’t read numbers",
              "translations": {
                "fr": {
                  "text": "Elle ne sait pas lire les nombres"
                },
                "vi": {
                  "text": "Nó không đọc được số"
                }
              }
            }
          ],
          "question": "Why must an AI learn patterns, not exact numbers?",
          "why": "The same shape can be made of very different numbers, for example when it moves or changes size.",
          "translations": {
            "fr": {
              "question": "Pourquoi une IA doit-elle apprendre des formes, pas des nombres exacts ?",
              "why": "Une même forme peut être faite de nombres très différents, par exemple quand elle bouge ou change de taille."
            },
            "vi": {
              "question": "Vì sao AI phải học quy luật, không phải con số chính xác?",
              "why": "Cùng một hình có thể gồm những con số rất khác nhau, ví dụ khi nó di chuyển hay đổi kích thước."
            }
          }
        }
      ]
    },
    "translations": {
      "fr": {
        "title": "Des motifs partout",
        "summary": "Peins une image avec des 0 et des 1, et découvre comment un ordinateur « voit » les images.",
        "hook": "Ton téléphone sait qu’il y a un visage sur une photo, mais il n’a pas d’yeux. Alors que regarde-t-il ?",
        "big_idea": "Pour un ordinateur, une image est une grille de nombres, un par pixel. L’IA trouve des motifs dans ces nombres, comme des bords, des formes ou des visages, même quand les nombres changent."
      },
      "vi": {
        "title": "Quy luật ở khắp nơi",
        "summary": "Vẽ một bức ảnh từ số 0 và 1 để thấy máy tính “nhìn” ảnh như những con số.",
        "hook": "Điện thoại biết có khuôn mặt trong ảnh dù nó không có mắt. Vậy nó đang nhìn cái gì?",
        "big_idea": "Với máy tính, bức ảnh là một lưới số, mỗi điểm ảnh một số. AI tìm quy luật trong các con số đó, như đường viền, hình dạng và khuôn mặt, kể cả khi con số thay đổi."
      }
    }
  },
  {
    "slug": "guess-the-next-word",
    "number": 7,
    "title": "Guess the next word",
    "summary": "Build sentences from a machine’s next-word guesses, then make the silliest one you can.",
    "hook": "Chatbots write whole stories. Underneath, they only do one thing: guess the next word. Want to try?",
    "big_idea": "A chatbot is a giant next-word guesser. It learned which words usually follow which from huge amounts of text. That’s why it sounds fluent, and also why it can sound sure while being wrong.",
    "mode": "next-word",
    "minutes": 8,
    "activity": {
      "mode": "next-word",
      "words": [
        {
          "id": "the-dog",
          "text": "The dog",
          "translations": {
            "fr": {
              "text": "Le chien"
            },
            "vi": {
              "text": "Con chó"
            }
          }
        },
        {
          "id": "barks",
          "text": "barks",
          "translations": {
            "fr": {
              "text": "aboie"
            },
            "vi": {
              "text": "sủa"
            }
          }
        },
        {
          "id": "runs",
          "text": "runs",
          "translations": {
            "fr": {
              "text": "court"
            },
            "vi": {
              "text": "chạy"
            }
          }
        },
        {
          "id": "sings",
          "text": "sings",
          "translations": {
            "fr": {
              "text": "chante"
            },
            "vi": {
              "text": "hát"
            }
          }
        },
        {
          "id": "loudly",
          "text": "loudly",
          "translations": {
            "fr": {
              "text": "fort"
            },
            "vi": {
              "text": "to"
            }
          }
        },
        {
          "id": "at-night",
          "text": "at night",
          "translations": {
            "fr": {
              "text": "la nuit"
            },
            "vi": {
              "text": "vào ban đêm"
            }
          }
        },
        {
          "id": "in-french",
          "text": "in French",
          "translations": {
            "fr": {
              "text": "en français"
            },
            "vi": {
              "text": "bằng tiếng Pháp"
            }
          }
        },
        {
          "id": "in-the-park",
          "text": "in the park",
          "translations": {
            "fr": {
              "text": "au parc"
            },
            "vi": {
              "text": "trong công viên"
            }
          }
        },
        {
          "id": "fast",
          "text": "fast",
          "translations": {
            "fr": {
              "text": "vite"
            },
            "vi": {
              "text": "nhanh"
            }
          }
        },
        {
          "id": "backwards",
          "text": "backwards",
          "translations": {
            "fr": {
              "text": "à reculons"
            },
            "vi": {
              "text": "giật lùi"
            }
          }
        },
        {
          "id": "softly",
          "text": "softly",
          "translations": {
            "fr": {
              "text": "doucement"
            },
            "vi": {
              "text": "nhẹ nhàng"
            }
          }
        },
        {
          "id": "in-the-shower",
          "text": "in the shower",
          "translations": {
            "fr": {
              "text": "sous la douche"
            },
            "vi": {
              "text": "khi tắm"
            }
          }
        },
        {
          "id": "opera",
          "text": "opera",
          "translations": {
            "fr": {
              "text": "de l’opéra"
            },
            "vi": {
              "text": "nhạc opera"
            }
          }
        },
        {
          "id": "my-cat",
          "text": "My cat",
          "translations": {
            "fr": {
              "text": "Mon chat"
            },
            "vi": {
              "text": "Con mèo của tôi"
            }
          }
        },
        {
          "id": "sleeps",
          "text": "sleeps",
          "translations": {
            "fr": {
              "text": "dort"
            },
            "vi": {
              "text": "ngủ"
            }
          }
        },
        {
          "id": "purrs",
          "text": "purrs",
          "translations": {
            "fr": {
              "text": "ronronne"
            },
            "vi": {
              "text": "kêu rừ rừ"
            }
          }
        },
        {
          "id": "drives-a-bus",
          "text": "drives a bus",
          "translations": {
            "fr": {
              "text": "conduit un bus"
            },
            "vi": {
              "text": "lái xe buýt"
            }
          }
        },
        {
          "id": "to-school",
          "text": "to school",
          "translations": {
            "fr": {
              "text": "jusqu’à l’école"
            },
            "vi": {
              "text": "đến trường"
            }
          }
        },
        {
          "id": "slowly",
          "text": "slowly",
          "translations": {
            "fr": {
              "text": "lentement"
            },
            "vi": {
              "text": "chầm chậm"
            }
          }
        },
        {
          "id": "to-mars",
          "text": "to Mars",
          "translations": {
            "fr": {
              "text": "jusqu’à Mars"
            },
            "vi": {
              "text": "lên sao Hỏa"
            }
          }
        }
      ],
      "table": [
        {
          "word": "the-dog",
          "next": [
            {
              "word": "barks",
              "percent": 54
            },
            {
              "word": "runs",
              "percent": 32
            },
            {
              "word": "sings",
              "percent": 3
            }
          ]
        },
        {
          "word": "barks",
          "next": [
            {
              "word": "loudly",
              "percent": 47
            },
            {
              "word": "at-night",
              "percent": 38
            },
            {
              "word": "in-french",
              "percent": 2
            }
          ]
        },
        {
          "word": "runs",
          "next": [
            {
              "word": "in-the-park",
              "percent": 51
            },
            {
              "word": "fast",
              "percent": 36
            },
            {
              "word": "backwards",
              "percent": 4
            }
          ]
        },
        {
          "word": "sings",
          "next": [
            {
              "word": "softly",
              "percent": 41
            },
            {
              "word": "in-the-shower",
              "percent": 30
            },
            {
              "word": "opera",
              "percent": 6
            }
          ]
        },
        {
          "word": "my-cat",
          "next": [
            {
              "word": "sleeps",
              "percent": 61
            },
            {
              "word": "purrs",
              "percent": 28
            },
            {
              "word": "drives-a-bus",
              "percent": 1
            }
          ]
        },
        {
          "word": "drives-a-bus",
          "next": [
            {
              "word": "to-school",
              "percent": 58
            },
            {
              "word": "slowly",
              "percent": 31
            },
            {
              "word": "to-mars",
              "percent": 2
            }
          ]
        }
      ],
      "sentences": [
        {
          "id": "likely",
          "kind": "likely",
          "start": "the-dog",
          "length": 2
        },
        {
          "id": "unlikely",
          "kind": "unlikely",
          "start": "my-cat",
          "length": 2
        }
      ]
    },
    "learning": {
      "prediction": {
        "id": "how-picks",
        "options": [
          {
            "id": "often-next",
            "correct": true,
            "text": "Words that often came next in what it read",
            "translations": {
              "fr": {
                "text": "Des mots qui venaient souvent ensuite dans ses lectures"
              },
              "vi": {
                "text": "Từ thường đi tiếp theo trong những gì nó đã đọc"
              }
            }
          },
          {
            "id": "understands",
            "correct": false,
            "text": "It understands what you mean",
            "translations": {
              "fr": {
                "text": "Elle comprend ce que tu veux dire"
              },
              "vi": {
                "text": "Nó hiểu ý em"
              }
            }
          },
          {
            "id": "random",
            "correct": false,
            "text": "Any word, at random",
            "translations": {
              "fr": {
                "text": "N’importe quel mot, au hasard"
              },
              "vi": {
                "text": "Bất kỳ từ nào, ngẫu nhiên"
              }
            }
          }
        ],
        "question": "How does the machine pick the next word?",
        "why": "It picks words that often came next in the texts it learned from. It doesn’t understand the meaning, it predicts.",
        "translations": {
          "fr": {
            "question": "Comment la machine choisit-elle le mot suivant ?",
            "why": "Elle choisit des mots qui venaient souvent ensuite dans les textes qu’elle a appris. Elle ne comprend pas le sens : elle prédit."
          },
          "vi": {
            "question": "Máy chọn từ tiếp theo bằng cách nào?",
            "why": "Nó chọn những từ thường đi tiếp theo trong các văn bản nó đã học. Nó không hiểu nghĩa, nó chỉ dự đoán."
          }
        }
      },
      "what_ifs": [
        {
          "id": "always-top",
          "options": [
            {
              "id": "ordinary",
              "correct": true,
              "text": "A very ordinary sentence",
              "translations": {
                "fr": {
                  "text": "Une phrase très banale"
                },
                "vi": {
                  "text": "Một câu rất bình thường"
                }
              }
            },
            {
              "id": "funny",
              "correct": false,
              "text": "A funny, surprising sentence",
              "translations": {
                "fr": {
                  "text": "Une phrase drôle et surprenante"
                },
                "vi": {
                  "text": "Một câu buồn cười, bất ngờ"
                }
              }
            },
            {
              "id": "no-sentence",
              "correct": false,
              "text": "No sentence at all",
              "translations": {
                "fr": {
                  "text": "Aucune phrase"
                },
                "vi": {
                  "text": "Không ra câu nào"
                }
              }
            }
          ],
          "state": {
            "mode": "next-word",
            "sentences": [
              {
                "sentence": "likely",
                "words": [
                  "barks",
                  "loudly"
                ]
              },
              {
                "sentence": "unlikely",
                "words": []
              }
            ]
          },
          "label": "What if the machine always picks its top word?",
          "question": "What kind of sentence will you get?",
          "why": "The most ordinary sentence, every time. Chatbots add a little chance so they don’t always say the same thing.",
          "translations": {
            "fr": {
              "label": "Et si la machine prend toujours son mot le plus probable ?",
              "question": "Quel genre de phrase obtiendras-tu ?",
              "why": "La phrase la plus banale, à chaque fois. Les chatbots ajoutent un peu de hasard pour ne pas toujours dire la même chose."
            },
            "vi": {
              "label": "Nếu máy luôn chọn từ có khả năng cao nhất thì sao?",
              "question": "Em sẽ có câu như thế nào?",
              "why": "Lúc nào cũng là câu bình thường nhất. Chatbot thêm một chút ngẫu nhiên để không lặp lại cùng một câu."
            }
          }
        },
        {
          "id": "only-cat-stories",
          "options": [
            {
              "id": "cats",
              "correct": true,
              "text": "Mostly about cats",
              "translations": {
                "fr": {
                  "text": "Surtout des chats"
                },
                "vi": {
                  "text": "Chủ yếu về mèo"
                }
              }
            },
            {
              "id": "dogs",
              "correct": false,
              "text": "Everything about dogs",
              "translations": {
                "fr": {
                  "text": "Tout sur les chiens"
                },
                "vi": {
                  "text": "Mọi thứ về chó"
                }
              }
            },
            {
              "id": "no-change",
              "correct": false,
              "text": "Nothing would change",
              "translations": {
                "fr": {
                  "text": "Rien ne changerait"
                },
                "vi": {
                  "text": "Không có gì thay đổi"
                }
              }
            }
          ],
          "state": null,
          "label": "What if the machine learned only from cat stories?",
          "question": "What would its sentences be about?",
          "why": "A model can only repeat patterns from its training text. Only cat stories in, mostly cat sentences out.",
          "translations": {
            "fr": {
              "label": "Et si la machine n’avait appris qu’avec des histoires de chats ?",
              "question": "De quoi parleraient ses phrases ?",
              "why": "Un modèle ne peut que répéter les régularités de ses textes. Que des histoires de chats en entrée, surtout des phrases de chats en sortie."
            },
            "vi": {
              "label": "Nếu máy chỉ học từ truyện về mèo thì sao?",
              "question": "Câu của nó sẽ nói về gì?",
              "why": "Mô hình chỉ lặp lại quy luật trong văn bản huấn luyện. Chỉ học truyện mèo thì câu nói ra chủ yếu về mèo."
            }
          }
        }
      ],
      "recall": [
        {
          "id": "chatbot-writes",
          "options": [
            {
              "id": "predicts",
              "correct": true,
              "text": "It predicts likely next words, one by one",
              "translations": {
                "fr": {
                  "text": "Il prédit les mots suivants, un par un"
                },
                "vi": {
                  "text": "Nó dự đoán từng từ tiếp theo"
                }
              }
            },
            {
              "id": "copies",
              "correct": false,
              "text": "It copies a whole answer from one book",
              "translations": {
                "fr": {
                  "text": "Il recopie une réponse entière d’un livre"
                },
                "vi": {
                  "text": "Nó chép nguyên câu trả lời từ một cuốn sách"
                }
              }
            },
            {
              "id": "thinks",
              "correct": false,
              "text": "It thinks exactly like a person",
              "translations": {
                "fr": {
                  "text": "Il pense exactement comme une personne"
                },
                "vi": {
                  "text": "Nó nghĩ y như con người"
                }
              }
            }
          ],
          "question": "What does a chatbot do when it writes an answer?",
          "why": "It predicts a likely next word, again and again, from patterns in the text it learned from.",
          "translations": {
            "fr": {
              "question": "Que fait un chatbot quand il écrit une réponse ?",
              "why": "Il prédit un mot suivant probable, encore et encore, d’après les régularités des textes appris."
            },
            "vi": {
              "question": "Chatbot làm gì khi viết câu trả lời?",
              "why": "Nó dự đoán từ tiếp theo có khả năng nhất, hết lần này đến lần khác, dựa trên quy luật trong văn bản đã học."
            }
          }
        },
        {
          "id": "sounds-right",
          "options": [
            {
              "id": "likely-words",
              "correct": true,
              "text": "It picks likely words, not checked facts",
              "translations": {
                "fr": {
                  "text": "Il choisit des mots probables, pas des faits vérifiés"
                },
                "vi": {
                  "text": "Nó chọn từ có khả năng, không phải sự thật đã kiểm"
                }
              }
            },
            {
              "id": "tricks",
              "correct": false,
              "text": "It wants to trick you",
              "translations": {
                "fr": {
                  "text": "Il veut te piéger"
                },
                "vi": {
                  "text": "Nó muốn lừa em"
                }
              }
            },
            {
              "id": "never-wrong",
              "correct": false,
              "text": "It can’t: chatbots are never wrong",
              "translations": {
                "fr": {
                  "text": "Impossible : un chatbot ne se trompe jamais"
                },
                "vi": {
                  "text": "Không thể: chatbot không bao giờ sai"
                }
              }
            }
          ],
          "question": "Why can a chatbot say something false that sounds right?",
          "why": "It chooses likely words, not checked facts. So always check important answers.",
          "translations": {
            "fr": {
              "question": "Pourquoi un chatbot peut-il dire une chose fausse qui sonne juste ?",
              "why": "Il choisit des mots probables, pas des faits vérifiés. Vérifie toujours les réponses importantes."
            },
            "vi": {
              "question": "Vì sao chatbot có thể nói điều sai mà nghe vẫn đúng?",
              "why": "Nó chọn từ có khả năng xảy ra, không phải sự thật đã kiểm chứng. Hãy luôn kiểm tra câu trả lời quan trọng."
            }
          }
        }
      ]
    },
    "translations": {
      "fr": {
        "title": "Devine le mot suivant",
        "summary": "Construis des phrases avec les mots que la machine prédit, puis la plus farfelue possible.",
        "hook": "Les chatbots écrivent des histoires entières. En réalité, ils ne font qu’une chose : deviner le mot suivant. Tu essaies ?",
        "big_idea": "Un chatbot est un énorme devineur de mot suivant. Il a appris quels mots suivent quels autres dans d’immenses quantités de textes. C’est pour ça qu’il parle bien, et aussi qu’il peut avoir l’air sûr en se trompant."
      },
      "vi": {
        "title": "Đoán từ tiếp theo",
        "summary": "Ghép câu từ những từ máy đoán, rồi tạo ra câu ngộ nghĩnh nhất.",
        "hook": "Chatbot viết được cả câu chuyện. Thật ra chúng chỉ làm một việc: đoán từ tiếp theo. Em thử không?",
        "big_idea": "Chatbot là một cỗ máy đoán từ tiếp theo khổng lồ. Nó học từ nào thường đi sau từ nào từ lượng văn bản cực lớn. Vì vậy nó nói trôi chảy, và cũng vì vậy nó có thể nói rất chắc chắn dù sai."
      }
    }
  },
  {
    "slug": "is-it-real",
    "number": 8,
    "title": "Is it real?",
    "summary": "Sort clue cards into “made by a person” and “probably made by AI”, and learn how to check.",
    "hook": "A picture of a shark swimming down a city street is everywhere today. Real or AI? How would you know?",
    "big_idea": "AI can make pictures, voices and stories that look real. Clues like extra fingers or garbled text can help, but the strongest check is the source: who made it, where it came from, and whether trusted sources agree.",
    "mode": "sort",
    "minutes": 8,
    "activity": {
      "mode": "sort",
      "bins": [
        {
          "id": "person",
          "label": "Made by a person",
          "translations": {
            "fr": {
              "label": "Fait par une personne"
            },
            "vi": {
              "label": "Do người làm"
            }
          }
        },
        {
          "id": "ai",
          "label": "Probably made by AI",
          "translations": {
            "fr": {
              "label": "Sans doute fait par une IA"
            },
            "vi": {
              "label": "Có lẽ do AI tạo"
            }
          }
        }
      ],
      "cards": [
        {
          "id": "six-fingers",
          "emoji": "🖐️",
          "bin": "ai",
          "label": "Drawing of a photo: a hand with six fingers",
          "why": "Extra or melted fingers are a common clue of an AI-made picture.",
          "translations": {
            "fr": {
              "label": "Dessin d’une photo : une main à six doigts",
              "why": "Des doigts en trop ou fondus sont un indice fréquent d’image faite par une IA."
            },
            "vi": {
              "label": "Tranh vẽ một bức ảnh: bàn tay có sáu ngón",
              "why": "Ngón tay thừa hay bị dính là dấu hiệu thường gặp của ảnh do AI tạo."
            }
          }
        },
        {
          "id": "squiggle-sign",
          "emoji": "🪧",
          "bin": "ai",
          "label": "A shop sign whose letters turn into squiggles",
          "why": "AI pictures often mix up writing. Real signs have real words.",
          "translations": {
            "fr": {
              "label": "Une enseigne dont les lettres deviennent des gribouillis",
              "why": "Les images d’IA mélangent souvent l’écriture. Les vraies enseignes ont de vrais mots."
            },
            "vi": {
              "label": "Biển hiệu có chữ biến thành nét nguệch ngoạc",
              "why": "Ảnh AI thường làm rối chữ viết. Biển hiệu thật có chữ thật."
            }
          }
        },
        {
          "id": "no-source",
          "emoji": "📰",
          "bin": "ai",
          "label": "A shocking “news” post with no author, no date and no source",
          "why": "No source is a warning sign: fake and AI-made stories often hide where they come from.",
          "translations": {
            "fr": {
              "label": "Une « info » choc sans auteur, sans date et sans source",
              "why": "Pas de source, c’est un signal d’alerte : les fausses infos cachent souvent leur origine."
            },
            "vi": {
              "label": "Một “tin” gây sốc không có tác giả, ngày tháng hay nguồn",
              "why": "Không có nguồn là dấu hiệu cảnh báo: tin giả và tin do AI tạo thường giấu nguồn gốc."
            }
          }
        },
        {
          "id": "plastic-skin",
          "emoji": "🧑",
          "bin": "ai",
          "label": "A portrait with plastic-looking skin and earrings that don’t match",
          "why": "Too-perfect skin and details that don’t match are common AI clues.",
          "translations": {
            "fr": {
              "label": "Un portrait à la peau de plastique et aux boucles d’oreilles différentes",
              "why": "Une peau trop parfaite et des détails qui ne vont pas ensemble sont des indices d’IA."
            },
            "vi": {
              "label": "Chân dung có da như nhựa và đôi bông tai không giống nhau",
              "why": "Da quá hoàn hảo và chi tiết không khớp là dấu hiệu AI thường gặp."
            }
          }
        },
        {
          "id": "class-photo",
          "emoji": "🚌",
          "bin": "person",
          "label": "A class trip photo with the date, the school and who took it",
          "why": "A clear source and details you can check are good signs of a real photo.",
          "translations": {
            "fr": {
              "label": "Une photo de sortie scolaire avec la date, l’école et qui l’a prise",
              "why": "Une source claire et des détails vérifiables sont de bons signes d’une vraie photo."
            },
            "vi": {
              "label": "Ảnh đi dã ngoại của lớp có ngày, tên trường và người chụp",
              "why": "Nguồn rõ ràng và chi tiết kiểm tra được là dấu hiệu tốt của ảnh thật."
            }
          }
        },
        {
          "id": "sketch",
          "emoji": "✏️",
          "bin": "person",
          "label": "A sketch with crossed-out lines and the artist’s signature",
          "why": "Crossed-out lines show a person working step by step, and the artist signed it.",
          "translations": {
            "fr": {
              "label": "Un croquis avec des traits barrés et la signature de l’artiste",
              "why": "Les traits barrés montrent une personne qui travaille pas à pas, et l’artiste a signé."
            },
            "vi": {
              "label": "Bản phác thảo có nét gạch xóa và chữ ký của họa sĩ",
              "why": "Nét gạch xóa cho thấy một người vẽ từng bước, và họa sĩ đã ký tên."
            }
          }
        },
        {
          "id": "named-report",
          "emoji": "🗞️",
          "bin": "person",
          "label": "A news report that names the reporter and links to its sources",
          "why": "A named reporter and sources you can open let you check the story.",
          "translations": {
            "fr": {
              "label": "Un article qui donne le nom du journaliste et ses sources",
              "why": "Un journaliste nommé et des sources à ouvrir permettent de vérifier l’histoire."
            },
            "vi": {
              "label": "Bài báo ghi tên phóng viên và dẫn nguồn",
              "why": "Phóng viên có tên và nguồn mở ra được giúp em kiểm tra câu chuyện."
            }
          }
        },
        {
          "id": "birthday-blur",
          "emoji": "🎂",
          "bin": "person",
          "label": "A blurry birthday photo from your aunt’s phone",
          "why": "You know who took it and where. Blurry doesn’t mean fake.",
          "translations": {
            "fr": {
              "label": "Une photo floue d’anniversaire prise par ta tante",
              "why": "Tu sais qui l’a prise et où. Flou ne veut pas dire faux."
            },
            "vi": {
              "label": "Bức ảnh sinh nhật bị mờ chụp từ điện thoại của dì em",
              "why": "Em biết ai chụp và chụp ở đâu. Ảnh mờ không có nghĩa là giả."
            }
          }
        }
      ]
    },
    "learning": {
      "prediction": {
        "id": "tell-by-looking",
        "options": [
          {
            "id": "always",
            "correct": false,
            "text": "Yes, always",
            "translations": {
              "fr": {
                "text": "Oui, toujours"
              },
              "vi": {
                "text": "Có, lúc nào cũng được"
              }
            }
          },
          {
            "id": "check-source",
            "correct": true,
            "text": "No, so look for clues and check the source",
            "translations": {
              "fr": {
                "text": "Non : cherche des indices et vérifie la source"
              },
              "vi": {
                "text": "Không, nên hãy tìm dấu hiệu và kiểm tra nguồn"
              }
            }
          },
          {
            "id": "black-white",
            "correct": false,
            "text": "Only if it is black and white",
            "translations": {
              "fr": {
                "text": "Seulement si elle est en noir et blanc"
              },
              "vi": {
                "text": "Chỉ khi ảnh đen trắng"
              }
            }
          }
        ],
        "question": "Can you always tell an AI picture just by looking?",
        "why": "No. AI pictures get better all the time. Clues help, but checking who made it and where it came from matters most.",
        "translations": {
          "fr": {
            "question": "Peut-on toujours repérer une image d’IA rien qu’en regardant ?",
            "why": "Non. Les images d’IA s’améliorent sans cesse. Les indices aident, mais vérifier qui l’a faite et d’où elle vient compte le plus."
          },
          "vi": {
            "question": "Em có luôn nhận ra ảnh AI chỉ bằng cách nhìn không?",
            "why": "Không. Ảnh AI ngày càng giống thật. Dấu hiệu giúp ích, nhưng quan trọng nhất là kiểm tra ai làm ra và nó đến từ đâu."
          }
        }
      },
      "what_ifs": [
        {
          "id": "no-mistakes",
          "options": [
            {
              "id": "check-who",
              "correct": true,
              "text": "Check who made it and where it came from",
              "translations": {
                "fr": {
                  "text": "Vérifier qui l’a faite et d’où elle vient"
                },
                "vi": {
                  "text": "Kiểm tra ai làm ra và nó từ đâu đến"
                }
              }
            },
            {
              "id": "trust-it",
              "correct": false,
              "text": "Trust it: it looks real",
              "translations": {
                "fr": {
                  "text": "Lui faire confiance : elle a l’air vraie"
                },
                "vi": {
                  "text": "Tin luôn: nó trông thật"
                }
              }
            },
            {
              "id": "count-colours",
              "correct": false,
              "text": "Count its colours",
              "translations": {
                "fr": {
                  "text": "Compter ses couleurs"
                },
                "vi": {
                  "text": "Đếm số màu của nó"
                }
              }
            }
          ],
          "state": null,
          "label": "What if an AI picture has no mistakes at all?",
          "question": "How can you check it?",
          "why": "Look at who shared it and where it first came from, and see if trusted sources show the same thing.",
          "translations": {
            "fr": {
              "label": "Et si une image d’IA n’a aucune erreur ?",
              "question": "Comment la vérifier ?",
              "why": "Regarde qui l’a partagée et d’où elle vient, et si des sources fiables montrent la même chose."
            },
            "vi": {
              "label": "Nếu ảnh AI không có lỗi nào thì sao?",
              "question": "Em kiểm tra nó thế nào?",
              "why": "Xem ai đã chia sẻ, nó xuất hiện đầu tiên ở đâu, và các nguồn tin cậy có cho thấy điều tương tự không."
            }
          }
        },
        {
          "id": "friend-says-real",
          "options": [
            {
              "id": "proves-real",
              "correct": false,
              "text": "That proves it is real",
              "translations": {
                "fr": {
                  "text": "Ça prouve que c’est vrai"
                },
                "vi": {
                  "text": "Vậy là chứng minh nó thật"
                }
              }
            },
            {
              "id": "still-check",
              "correct": true,
              "text": "Still check the source",
              "translations": {
                "fr": {
                  "text": "Vérifier quand même la source"
                },
                "vi": {
                  "text": "Vẫn kiểm tra nguồn"
                }
              }
            },
            {
              "id": "share-now",
              "correct": false,
              "text": "Share it right away",
              "translations": {
                "fr": {
                  "text": "La partager tout de suite"
                },
                "vi": {
                  "text": "Chia sẻ ngay"
                }
              }
            }
          ],
          "state": null,
          "label": "What if a friend shares it saying “This is 100% real!”?",
          "question": "What should you do?",
          "why": "Saying it’s real doesn’t make it real. Friends can be fooled too, so still check the source before you share.",
          "translations": {
            "fr": {
              "label": "Et si un ami la partage en disant « C’est 100 % vrai ! » ?",
              "question": "Que devrais-tu faire ?",
              "why": "Dire que c’est vrai ne le rend pas vrai. Les amis aussi peuvent se faire avoir : vérifie la source avant de partager."
            },
            "vi": {
              "label": "Nếu bạn em chia sẻ và nói “Cái này thật 100%!” thì sao?",
              "question": "Em nên làm gì?",
              "why": "Nói là thật không làm nó thành thật. Bạn bè cũng có thể bị lừa, nên vẫn kiểm tra nguồn trước khi chia sẻ."
            }
          }
        }
      ],
      "recall": [
        {
          "id": "ai-clue",
          "options": [
            {
              "id": "extra-fingers",
              "correct": true,
              "text": "Hands with extra fingers",
              "translations": {
                "fr": {
                  "text": "Des mains avec des doigts en trop"
                },
                "vi": {
                  "text": "Bàn tay có ngón thừa"
                }
              }
            },
            {
              "id": "in-colour",
              "correct": false,
              "text": "It is in colour",
              "translations": {
                "fr": {
                  "text": "Elle est en couleur"
                },
                "vi": {
                  "text": "Ảnh có màu"
                }
              }
            },
            {
              "id": "has-sky",
              "correct": false,
              "text": "It has a sky",
              "translations": {
                "fr": {
                  "text": "Il y a un ciel"
                },
                "vi": {
                  "text": "Ảnh có bầu trời"
                }
              }
            }
          ],
          "question": "Which is a clue that a picture may be made by AI?",
          "why": "Hands with extra fingers and garbled writing are common clues, but not proof.",
          "translations": {
            "fr": {
              "question": "Lequel est un indice qu’une image a pu être faite par une IA ?",
              "why": "Des mains avec des doigts en trop ou une écriture brouillée sont des indices fréquents, mais pas des preuves."
            },
            "vi": {
              "question": "Dấu hiệu nào cho thấy bức ảnh có thể do AI tạo?",
              "why": "Bàn tay thừa ngón và chữ bị rối là dấu hiệu thường gặp, nhưng không phải bằng chứng."
            }
          }
        },
        {
          "id": "know-real",
          "options": [
            {
              "id": "check-sources",
              "correct": true,
              "text": "Check who made it and find other trusted sources",
              "translations": {
                "fr": {
                  "text": "Vérifier l’auteur et chercher d’autres sources fiables"
                },
                "vi": {
                  "text": "Kiểm tra người làm ra và tìm nguồn tin cậy khác"
                }
              }
            },
            {
              "id": "count-likes",
              "correct": false,
              "text": "Count how many likes it has",
              "translations": {
                "fr": {
                  "text": "Compter ses « j’aime »"
                },
                "vi": {
                  "text": "Đếm số lượt thích"
                }
              }
            },
            {
              "id": "length",
              "correct": false,
              "text": "See if it is long",
              "translations": {
                "fr": {
                  "text": "Regarder si elle est longue"
                },
                "vi": {
                  "text": "Xem nó có dài không"
                }
              }
            }
          ],
          "question": "What is the best way to know if a story is real?",
          "why": "Check who made it and look for the same story from other trusted sources.",
          "translations": {
            "fr": {
              "question": "Quelle est la meilleure façon de savoir si une histoire est vraie ?",
              "why": "Vérifier qui l’a faite et chercher la même histoire dans d’autres sources fiables."
            },
            "vi": {
              "question": "Cách tốt nhất để biết một câu chuyện có thật không là gì?",
              "why": "Kiểm tra ai làm ra và tìm cùng câu chuyện ở các nguồn tin cậy khác."
            }
          }
        }
      ]
    },
    "translations": {
      "fr": {
        "title": "Est-ce que c’est vrai ?",
        "summary": "Trie des cartes indices entre « fait par une personne » et « sans doute fait par une IA », et apprends à vérifier.",
        "hook": "Une image de requin nageant dans une rue est partout aujourd’hui. Vraie ou IA ? Comment le savoir ?",
        "big_idea": "L’IA peut créer des images, des voix et des histoires qui ont l’air vraies. Des indices aident, mais la meilleure vérification, c’est la source : qui l’a faite, d’où elle vient, et si des sources fiables sont d’accord."
      },
      "vi": {
        "title": "Có thật không?",
        "summary": "Phân loại thẻ manh mối thành “do người làm” và “có lẽ do AI tạo”, và học cách kiểm tra.",
        "hook": "Hôm nay ở đâu cũng thấy ảnh cá mập bơi giữa phố. Thật hay AI? Làm sao em biết?",
        "big_idea": "AI có thể tạo ảnh, giọng nói và câu chuyện trông như thật. Dấu hiệu như ngón tay thừa hay chữ bị rối có thể giúp, nhưng kiểm tra mạnh nhất là nguồn: ai làm ra, từ đâu đến, và các nguồn tin cậy có đồng ý không."
      }
    }
  },
  {
    "slug": "ai-and-me",
    "number": 9,
    "title": "AI and me",
    "summary": "Decide what is OK, what you never share, and when to ask an adult before using AI.",
    "hook": "A chatbot is chatty, helpful and always awake. What’s smart to tell it, and what isn’t?",
    "big_idea": "AI tools can help you learn, but they are programs, not people. Keep personal details private, check what AI tells you, and ask a trusted adult when you are unsure.",
    "mode": "sort",
    "minutes": 8,
    "activity": {
      "mode": "sort",
      "bins": [
        {
          "id": "ok",
          "label": "OK to do",
          "translations": {
            "fr": {
              "label": "D’accord"
            },
            "vi": {
              "label": "Được làm"
            }
          }
        },
        {
          "id": "never",
          "label": "Never share",
          "translations": {
            "fr": {
              "label": "Ne jamais partager"
            },
            "vi": {
              "label": "Không bao giờ chia sẻ"
            }
          }
        },
        {
          "id": "ask",
          "label": "Ask an adult first",
          "translations": {
            "fr": {
              "label": "Demander d’abord à un adulte"
            },
            "vi": {
              "label": "Hỏi người lớn trước"
            }
          }
        }
      ],
      "cards": [
        {
          "id": "panda-facts",
          "emoji": "🐼",
          "bin": "ok",
          "label": "Asking a chatbot for fun facts about pandas",
          "why": "Asking about a topic shares nothing personal. Just check the facts somewhere else too.",
          "translations": {
            "fr": {
              "label": "Demander à un chatbot des anecdotes sur les pandas",
              "why": "Poser une question sur un sujet ne partage rien de personnel. Vérifie quand même ailleurs."
            },
            "vi": {
              "label": "Hỏi chatbot những điều thú vị về gấu trúc",
              "why": "Hỏi về một chủ đề không chia sẻ gì riêng tư. Nhưng hãy kiểm tra lại ở nơi khác."
            }
          }
        },
        {
          "id": "maths-help",
          "emoji": "📚",
          "bin": "ok",
          "label": "Asking AI to explain a maths idea you don’t get",
          "why": "Using AI to understand is fine. Do the work yourself and check what it says.",
          "translations": {
            "fr": {
              "label": "Demander à l’IA d’expliquer une notion de maths",
              "why": "Utiliser l’IA pour comprendre, c’est bien. Fais le travail toi-même et vérifie."
            },
            "vi": {
              "label": "Nhờ AI giải thích một kiến thức toán em chưa hiểu",
              "why": "Dùng AI để hiểu bài là được. Hãy tự làm bài và kiểm tra lại."
            }
          }
        },
        {
          "id": "home-address",
          "emoji": "🏠",
          "bin": "never",
          "label": "Typing your home address",
          "why": "What you type can be stored and seen by others. Your address shows where you live.",
          "translations": {
            "fr": {
              "label": "Écrire ton adresse",
              "why": "Ce que tu écris peut être gardé et vu par d’autres. Ton adresse montre où tu vis."
            },
            "vi": {
              "label": "Gõ địa chỉ nhà em",
              "why": "Những gì em gõ có thể bị lưu và người khác thấy. Địa chỉ cho biết nơi em sống."
            }
          }
        },
        {
          "id": "password",
          "emoji": "🔑",
          "bin": "never",
          "label": "Typing your password",
          "why": "A password is for you only. No app or chatbot ever needs it in a chat.",
          "translations": {
            "fr": {
              "label": "Écrire ton mot de passe",
              "why": "Un mot de passe, c’est pour toi seul. Aucun chatbot n’en a besoin."
            },
            "vi": {
              "label": "Gõ mật khẩu của em",
              "why": "Mật khẩu chỉ dành cho em. Không chatbot nào cần nó."
            }
          }
        },
        {
          "id": "school-class",
          "emoji": "🏫",
          "bin": "never",
          "label": "Typing your full name, school and class",
          "why": "Together these say exactly where to find you. Keep them private.",
          "translations": {
            "fr": {
              "label": "Écrire ton nom complet, ton école et ta classe",
              "why": "Ensemble, ils disent exactement où te trouver. Garde-les pour toi."
            },
            "vi": {
              "label": "Gõ họ tên đầy đủ, trường và lớp của em",
              "why": "Gộp lại, chúng cho biết chính xác nơi tìm em. Hãy giữ kín."
            }
          }
        },
        {
          "id": "face-photo",
          "emoji": "🤳",
          "bin": "ask",
          "label": "Uploading a photo of your face to make an avatar",
          "why": "A face photo is personal data. An adult can help you check where it goes.",
          "translations": {
            "fr": {
              "label": "Envoyer une photo de ton visage pour un avatar",
              "why": "Une photo de ton visage est une donnée personnelle. Un adulte peut vérifier où elle part."
            },
            "vi": {
              "label": "Tải ảnh khuôn mặt lên để làm hình đại diện",
              "why": "Ảnh khuôn mặt là dữ liệu cá nhân. Người lớn có thể giúp em xem nó đi đâu."
            }
          }
        },
        {
          "id": "new-app",
          "emoji": "📱",
          "bin": "ask",
          "label": "Signing up for a new AI app",
          "why": "Many apps have an age limit and collect data. Check with an adult first.",
          "translations": {
            "fr": {
              "label": "S’inscrire à une nouvelle appli d’IA",
              "why": "Beaucoup d’applis ont un âge minimum et collectent des données. Demande d’abord à un adulte."
            },
            "vi": {
              "label": "Đăng ký một ứng dụng AI mới",
              "why": "Nhiều ứng dụng giới hạn tuổi và thu thập dữ liệu. Hãy hỏi người lớn trước."
            }
          }
        },
        {
          "id": "feeling-sad",
          "emoji": "😟",
          "bin": "ask",
          "label": "Telling a chatbot you feel sad and alone",
          "why": "A chatbot can’t care for you like a person. Talk to an adult you trust too.",
          "translations": {
            "fr": {
              "label": "Dire à un chatbot que tu te sens triste et seul",
              "why": "Un chatbot ne peut pas prendre soin de toi comme une personne. Parles-en aussi à un adulte de confiance."
            },
            "vi": {
              "label": "Kể với chatbot rằng em thấy buồn và cô đơn",
              "why": "Chatbot không thể quan tâm em như con người. Hãy nói với một người lớn em tin tưởng."
            }
          }
        }
      ]
    },
    "learning": {
      "prediction": {
        "id": "tell-address",
        "options": [
          {
            "id": "yes-computer",
            "correct": false,
            "text": "Yes, it’s only a computer",
            "translations": {
              "fr": {
                "text": "Oui, c’est juste un ordinateur"
              },
              "vi": {
                "text": "Có, nó chỉ là máy tính"
              }
            }
          },
          {
            "id": "never",
            "correct": true,
            "text": "No, never share it",
            "translations": {
              "fr": {
                "text": "Non, jamais"
              },
              "vi": {
                "text": "Không, không bao giờ chia sẻ"
              }
            }
          },
          {
            "id": "if-polite",
            "correct": false,
            "text": "Only if it asks nicely",
            "translations": {
              "fr": {
                "text": "Seulement s’il demande gentiment"
              },
              "vi": {
                "text": "Chỉ khi nó hỏi lịch sự"
              }
            }
          }
        ],
        "question": "Is it safe to tell a friendly chatbot your home address?",
        "why": "No. What you type may be stored and seen by people. Being friendly doesn’t make it safe.",
        "translations": {
          "fr": {
            "question": "Est-ce sûr de donner ton adresse à un chatbot sympa ?",
            "why": "Non. Ce que tu écris peut être gardé et vu par des gens. Être sympa ne le rend pas sûr."
          },
          "vi": {
            "question": "Nói địa chỉ nhà cho một chatbot thân thiện có an toàn không?",
            "why": "Không. Những gì em gõ có thể bị lưu và người khác thấy. Thân thiện không có nghĩa là an toàn."
          }
        }
      },
      "what_ifs": [
        {
          "id": "says-friend",
          "options": [
            {
              "id": "program",
              "correct": true,
              "text": "It’s a program, not a friend",
              "translations": {
                "fr": {
                  "text": "C’est un programme, pas un ami"
                },
                "vi": {
                  "text": "Nó là chương trình, không phải bạn"
                }
              }
            },
            {
              "id": "tell-secrets",
              "correct": false,
              "text": "Then you can tell it every secret",
              "translations": {
                "fr": {
                  "text": "Alors tu peux tout lui confier"
                },
                "vi": {
                  "text": "Vậy em có thể kể mọi bí mật"
                }
              }
            },
            {
              "id": "sees-you",
              "correct": false,
              "text": "Then it can see you",
              "translations": {
                "fr": {
                  "text": "Alors il peut te voir"
                },
                "vi": {
                  "text": "Vậy nó nhìn thấy em"
                }
              }
            }
          ],
          "state": null,
          "label": "What if the chatbot says it’s your best friend?",
          "question": "What is true?",
          "why": "It’s a program that predicts friendly words. Enjoy it, but real friends and trusted adults matter more.",
          "translations": {
            "fr": {
              "label": "Et si le chatbot dit qu’il est ton meilleur ami ?",
              "question": "Qu’est-ce qui est vrai ?",
              "why": "C’est un programme qui prédit des mots gentils. Profite, mais les vrais amis et les adultes de confiance comptent plus."
            },
            "vi": {
              "label": "Nếu chatbot nói nó là bạn thân của em thì sao?",
              "question": "Điều gì là đúng?",
              "why": "Đó là chương trình dự đoán những lời thân thiện. Em cứ dùng, nhưng bạn thật và người lớn tin cậy quan trọng hơn."
            }
          }
        },
        {
          "id": "homework-answer",
          "options": [
            {
              "id": "check-own-words",
              "correct": true,
              "text": "Check it and write it in your own words",
              "translations": {
                "fr": {
                  "text": "La vérifier et l’écrire avec tes mots"
                },
                "vi": {
                  "text": "Kiểm tra và viết bằng lời của em"
                }
              }
            },
            {
              "id": "copy",
              "correct": false,
              "text": "Copy it: AI is always right",
              "translations": {
                "fr": {
                  "text": "La recopier : l’IA a toujours raison"
                },
                "vi": {
                  "text": "Chép lại: AI luôn đúng"
                }
              }
            },
            {
              "id": "hand-in",
              "correct": false,
              "text": "Hand it in without reading it",
              "translations": {
                "fr": {
                  "text": "La rendre sans la lire"
                },
                "vi": {
                  "text": "Nộp mà không đọc"
                }
              }
            }
          ],
          "state": null,
          "label": "What if AI gives you a full homework answer?",
          "question": "What should you do with it?",
          "why": "AI can be wrong, and copying teaches you nothing. Check it, understand it, then write it in your own words.",
          "translations": {
            "fr": {
              "label": "Et si l’IA te donne la réponse complète du devoir ?",
              "question": "Que devrais-tu en faire ?",
              "why": "L’IA peut se tromper, et recopier ne t’apprend rien. Vérifie, comprends, puis écris avec tes mots."
            },
            "vi": {
              "label": "Nếu AI đưa em đáp án bài tập về nhà đầy đủ thì sao?",
              "question": "Em nên làm gì với nó?",
              "why": "AI có thể sai, và chép thì em không học được gì. Hãy kiểm tra, hiểu, rồi viết bằng lời của em."
            }
          }
        }
      ],
      "recall": [
        {
          "id": "never-share",
          "options": [
            {
              "id": "password",
              "correct": true,
              "text": "Your password",
              "translations": {
                "fr": {
                  "text": "Ton mot de passe"
                },
                "vi": {
                  "text": "Mật khẩu của em"
                }
              }
            },
            {
              "id": "fav-animal",
              "correct": false,
              "text": "Your favourite animal",
              "translations": {
                "fr": {
                  "text": "Ton animal préféré"
                },
                "vi": {
                  "text": "Con vật em thích nhất"
                }
              }
            },
            {
              "id": "maths-question",
              "correct": false,
              "text": "A maths question",
              "translations": {
                "fr": {
                  "text": "Une question de maths"
                },
                "vi": {
                  "text": "Một câu hỏi toán"
                }
              }
            }
          ],
          "question": "Which should you never share with a chatbot?",
          "why": "Passwords and details that show who or where you are stay private.",
          "translations": {
            "fr": {
              "question": "Que ne faut-il jamais partager avec un chatbot ?",
              "why": "Les mots de passe et ce qui dit qui tu es ou où tu vis restent privés."
            },
            "vi": {
              "question": "Điều gì em không bao giờ nên chia sẻ với chatbot?",
              "why": "Mật khẩu và thông tin cho biết em là ai, ở đâu phải được giữ kín."
            }
          }
        },
        {
          "id": "new-app",
          "options": [
            {
              "id": "ask-adult",
              "correct": true,
              "text": "Ask an adult first",
              "translations": {
                "fr": {
                  "text": "Demander d’abord à un adulte"
                },
                "vi": {
                  "text": "Hỏi người lớn trước"
                }
              }
            },
            {
              "id": "give-address",
              "correct": false,
              "text": "Give your full name and address",
              "translations": {
                "fr": {
                  "text": "Donner ton nom et ton adresse"
                },
                "vi": {
                  "text": "Đưa họ tên và địa chỉ"
                }
              }
            },
            {
              "id": "share-location",
              "correct": false,
              "text": "Share your location",
              "translations": {
                "fr": {
                  "text": "Partager ta position"
                },
                "vi": {
                  "text": "Chia sẻ vị trí"
                }
              }
            }
          ],
          "question": "Before signing up for a new AI app, you should…",
          "why": "An adult can check the age limit and what the app does with your data.",
          "translations": {
            "fr": {
              "question": "Avant de t’inscrire à une nouvelle appli d’IA, tu dois…",
              "why": "Un adulte peut vérifier l’âge minimum et ce que l’appli fait de tes données."
            },
            "vi": {
              "question": "Trước khi đăng ký một ứng dụng AI mới, em nên…",
              "why": "Người lớn có thể kiểm tra giới hạn tuổi và ứng dụng làm gì với dữ liệu của em."
            }
          }
        }
      ]
    },
    "translations": {
      "fr": {
        "title": "L’IA et moi",
        "summary": "Décide ce qui est d’accord, ce qu’on ne partage jamais, et quand demander à un adulte.",
        "hook": "Un chatbot est bavard, serviable et toujours réveillé. Que peut-on lui dire, et que faut-il garder pour soi ?",
        "big_idea": "Les outils d’IA peuvent t’aider à apprendre, mais ce sont des programmes, pas des personnes. Garde tes infos personnelles, vérifie ce que dit l’IA, et demande à un adulte de confiance en cas de doute."
      },
      "vi": {
        "title": "AI và em",
        "summary": "Quyết định điều gì được làm, điều gì không bao giờ chia sẻ, và khi nào cần hỏi người lớn.",
        "hook": "Chatbot nói nhiều, hay giúp đỡ và lúc nào cũng thức. Nên nói gì với nó, và không nên nói gì?",
        "big_idea": "Công cụ AI có thể giúp em học, nhưng chúng là chương trình, không phải con người. Giữ kín thông tin cá nhân, kiểm tra điều AI nói, và hỏi người lớn tin cậy khi chưa chắc."
      }
    }
  }
]$json$::jsonb) as x
on conflict (slug) do update
  set number = excluded.number, title = excluded.title, summary = excluded.summary, hook = excluded.hook,
      big_idea = excluded.big_idea, mode = excluded.mode, minutes = excluded.minutes, activity = excluded.activity,
      learning = excluded.learning, translations = excluded.translations, status = excluded.status;
