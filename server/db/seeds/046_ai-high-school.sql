-- AI Basics, High school (15-18): 9 lessons (docs/specs/ai-basics.md), each with its activity, learning loop and practice, in
-- English with FR and VI translations. Our own text; the units follow the chapters of "My child, the AI and I"
-- (ai4family.eu, CC BY-SA 4.0). Safe to run twice: every lesson is upserted by slug.

insert into ai_lesson (slug, level, unit, number, title, summary, goal, task, hook, big_idea, worked_example, mission, mode, minutes, activity, learning, practice, translations, status)
select x->>'slug', x->>'level', (x->>'unit')::smallint, (x->>'number')::smallint, x->>'title', x->>'summary', x->>'goal', x->>'task', x->>'hook',
       x->>'big_idea', x->>'worked_example', x->>'mission', x->>'mode', (x->>'minutes')::smallint, x->'activity',
       x->'learning', x->'practice', x->'translations', 'published'
  from jsonb_array_elements($json$[
  {
    "slug": "trust-it-or-check-it",
    "level": "high_school",
    "unit": 1,
    "number": 1,
    "mode": "sort",
    "minutes": 12,
    "worked_example": null,
    "title": "Trust it or check it?",
    "summary": "Match how much you check an AI answer to what is at stake.",
    "goal": "Match how carefully you check an AI answer to what could go wrong.",
    "task": "Imagine AI answered each request. How should you treat its answer? Sort all 8 cards.",
    "hook": "The same chatbot suggests a film and a medicine dose, in the same confident voice. Should you treat both answers the same way?",
    "big_idea": "An AI’s tone tells you nothing about its accuracy. Two questions decide how far to trust an answer: what happens if it is wrong, and how easily can I check it? Low stakes: use it. Facts others will rely on: verify them in an independent source. Health, law, money or safety: AI can help you prepare questions, but a qualified person decides.",
    "mission": "Ask an AI three questions on a subject you know very well. Mark each answer right, partly right or wrong. What does that say about subjects you don’t know?",
    "translations": {
      "fr": {
        "title": "Faire confiance ou vérifier ?",
        "summary": "Adapte ta vérification d’une réponse d’IA à ce qui est en jeu.",
        "goal": "Vérifier une réponse d’IA selon ce qui pourrait mal tourner.",
        "task": "Imagine que l’IA a répondu à chaque demande. Que fais-tu de sa réponse ? Trie les 8 cartes.",
        "hook": "Le même chatbot conseille un film et une dose de médicament, avec la même assurance. Faut-il traiter les deux réponses pareil ?",
        "big_idea": "Le ton d’une IA ne dit rien de son exactitude. Deux questions décident de la confiance : que se passe-t-il si c’est faux, et puis-je vérifier facilement ? Enjeu faible : utilise-la. Faits sur lesquels d’autres compteront : vérifie ailleurs. Santé, droit, argent, sécurité : l’IA aide à préparer tes questions, mais une personne qualifiée décide.",
        "mission": "Pose à une IA trois questions sur un sujet que tu maîtrises. Note chaque réponse : juste, en partie juste, fausse. Qu’en déduis-tu pour les sujets que tu ne connais pas ?"
      },
      "vi": {
        "title": "Tin luôn hay kiểm tra?",
        "summary": "Kiểm tra câu trả lời của AI nhiều hay ít tùy vào hậu quả.",
        "goal": "Kiểm tra câu trả lời của AI kỹ đến đâu tùy theo hậu quả nếu sai.",
        "task": "Giả sử AI đã trả lời từng yêu cầu. Em nên xử lý câu trả lời thế nào? Xếp cả 8 thẻ.",
        "hook": "Cùng một chatbot gợi ý phim và liều thuốc, cùng giọng chắc nịch. Có nên đối xử với hai câu trả lời như nhau?",
        "big_idea": "Giọng điệu của AI không nói lên độ chính xác. Hai câu hỏi quyết định mức độ tin: nếu sai thì sao, và em kiểm tra có dễ không? Hậu quả nhỏ: cứ dùng. Thông tin người khác sẽ dựa vào: kiểm chứng ở nguồn độc lập. Sức khỏe, pháp luật, tiền bạc, an toàn: AI giúp em chuẩn bị câu hỏi, còn người có chuyên môn quyết định.",
        "mission": "Hỏi AI ba câu về chủ đề em rất rành. Đánh dấu từng câu: đúng, đúng một phần, sai. Điều đó nói gì về những chủ đề em không biết?"
      }
    },
    "activity": {
      "mode": "sort",
      "bins": [
        {
          "id": "use",
          "label": "Use it: low stakes",
          "means": "If it’s wrong, nothing bad happens",
          "translations": {
            "fr": {
              "label": "L’utiliser : enjeu faible",
              "means": "Si c’est faux, rien de grave"
            },
            "vi": {
              "label": "Cứ dùng: hậu quả nhỏ",
              "means": "Nếu sai cũng không sao"
            }
          }
        },
        {
          "id": "verify",
          "label": "Verify in another source",
          "means": "A fact you can look up",
          "translations": {
            "fr": {
              "label": "Vérifier ailleurs",
              "means": "Un fait que tu peux retrouver ailleurs"
            },
            "vi": {
              "label": "Kiểm chứng ở nguồn khác",
              "means": "Thông tin em tra cứu được"
            }
          }
        },
        {
          "id": "expert",
          "label": "A qualified person decides",
          "means": "Health, safety or a legal contract",
          "translations": {
            "fr": {
              "label": "Une personne qualifiée décide",
              "means": "Santé, sécurité ou contrat"
            },
            "vi": {
              "label": "Người có chuyên môn quyết định",
              "means": "Sức khỏe, an toàn hoặc hợp đồng"
            }
          }
        }
      ],
      "cards": [
        {
          "id": "band-names",
          "emoji": "🎸",
          "bin": "use",
          "label": "Ten name ideas for your band",
          "why": "Ideas can’t be false, and you choose.",
          "translations": {
            "fr": {
              "label": "Dix idées de nom pour ton groupe",
              "why": "Une idée n’est pas fausse, et c’est toi qui choisis."
            },
            "vi": {
              "label": "Mười ý tưởng tên ban nhạc",
              "why": "Ý tưởng thì không đúng hay sai, và em là người chọn."
            }
          }
        },
        {
          "id": "quote",
          "emoji": "📜",
          "bin": "verify",
          "label": "A quote for your history essay",
          "why": "Chatbots can invent quotes. Find the original before you cite it.",
          "translations": {
            "fr": {
              "label": "Une citation pour ta dissertation d’histoire",
              "why": "Les chatbots peuvent inventer des citations. Trouve l’original."
            },
            "vi": {
              "label": "Câu trích dẫn cho bài luận lịch sử",
              "why": "Chatbot có thể bịa trích dẫn. Tìm bản gốc trước khi dẫn."
            }
          }
        },
        {
          "id": "contract",
          "emoji": "🖊️",
          "bin": "expert",
          "label": "Whether to sign a job or rental contract",
          "why": "Mistakes can cost you for years. AI can list questions to ask.",
          "translations": {
            "fr": {
              "label": "Signer ou non un contrat de travail ou de location",
              "why": "Une erreur peut coûter cher longtemps. L’IA peut lister les questions à poser."
            },
            "vi": {
              "label": "Có nên ký hợp đồng lao động hay thuê nhà",
              "why": "Sai sót có thể trả giá nhiều năm. AI có thể liệt kê câu cần hỏi."
            }
          }
        },
        {
          "id": "medicine",
          "emoji": "💊",
          "bin": "expert",
          "label": "How much of a medicine you can take",
          "why": "Age, weight and other medicines matter. Ask a doctor or pharmacist.",
          "translations": {
            "fr": {
              "label": "La dose d’un médicament",
              "why": "L’âge, le poids et d’autres médicaments comptent. Demande à un médecin ou un pharmacien."
            },
            "vi": {
              "label": "Uống bao nhiêu thuốc là được",
              "why": "Tuổi, cân nặng và thuốc khác đều quan trọng. Hỏi bác sĩ hoặc dược sĩ."
            }
          }
        },
        {
          "id": "playlist",
          "emoji": "🎧",
          "bin": "use",
          "label": "A playlist for a road trip",
          "why": "If it is bad, you press skip.",
          "translations": {
            "fr": {
              "label": "Une playlist pour la route",
              "why": "Si c’est raté, tu passes au suivant."
            },
            "vi": {
              "label": "Danh sách nhạc cho chuyến đi",
              "why": "Không hay thì bấm chuyển bài."
            }
          }
        },
        {
          "id": "statistic",
          "emoji": "📊",
          "bin": "verify",
          "label": "A statistic for a class debate",
          "why": "Others will rely on it, so trace it to who measured it.",
          "translations": {
            "fr": {
              "label": "Une statistique pour un débat",
              "why": "D’autres s’y fieront : remonte à qui l’a mesurée."
            },
            "vi": {
              "label": "Số liệu cho buổi tranh luận",
              "why": "Người khác sẽ dựa vào nó, nên hãy tìm xem ai đo ra."
            }
          }
        },
        {
          "id": "wiring",
          "emoji": "⚡",
          "bin": "expert",
          "label": "Repairing a live electric socket",
          "why": "A wrong step can kill. Call an electrician.",
          "translations": {
            "fr": {
              "label": "Réparer une prise électrique sous tension",
              "why": "Une erreur peut tuer. Appelle un électricien."
            },
            "vi": {
              "label": "Sửa ổ điện đang có điện",
              "why": "Sai một bước có thể chết người. Gọi thợ điện."
            }
          }
        },
        {
          "id": "train-time",
          "emoji": "🚆",
          "bin": "verify",
          "label": "The time of the last train home",
          "why": "Times change. The railway’s own page takes a minute to check.",
          "translations": {
            "fr": {
              "label": "L’heure du dernier train",
              "why": "Les horaires changent. Le site officiel se vérifie en une minute."
            },
            "vi": {
              "label": "Giờ chuyến tàu cuối về nhà",
              "why": "Giờ tàu thay đổi. Xem trang chính thức chỉ mất một phút."
            }
          }
        }
      ]
    },
    "learning": {
      "prediction": {
        "id": "guess",
        "question": "What best tells you how carefully to check an AI answer?",
        "why": "A wrong film tip costs an evening; a wrong dose can cost a life. Confidence and length are writing style, not evidence.",
        "translations": {
          "fr": {
            "question": "Qu’est-ce qui dit le mieux s’il faut vérifier une réponse d’IA ?",
            "why": "Un mauvais film coûte une soirée ; une mauvaise dose, peut-être une vie. L’assurance et la longueur sont du style, pas des preuves."
          },
          "vi": {
            "question": "Điều gì cho biết rõ nhất cần kiểm tra câu trả lời AI kỹ đến đâu?",
            "why": "Gợi ý phim sai mất một buổi tối; liều thuốc sai có thể mất mạng. Giọng chắc chắn và độ dài chỉ là văn phong, không phải bằng chứng."
          }
        },
        "options": [
          {
            "id": "a",
            "correct": false,
            "text": "How long the answer is",
            "translations": {
              "fr": {
                "text": "La longueur de la réponse"
              },
              "vi": {
                "text": "Câu trả lời dài bao nhiêu"
              }
            }
          },
          {
            "id": "b",
            "correct": false,
            "text": "How confident it sounds",
            "translations": {
              "fr": {
                "text": "Son assurance"
              },
              "vi": {
                "text": "Nghe nó chắc chắn đến đâu"
              }
            }
          },
          {
            "id": "c",
            "correct": true,
            "text": "What happens if it is wrong",
            "translations": {
              "fr": {
                "text": "Ce qui arrive si c’est faux"
              },
              "vi": {
                "text": "Chuyện gì xảy ra nếu nó sai"
              }
            }
          }
        ]
      },
      "what_ifs": [
        {
          "id": "cites-sources",
          "label": "What if the answer comes with three sources?",
          "question": "Is the checking done?",
          "why": "A source may not exist or may not say that. Open it and read the passage.",
          "translations": {
            "fr": {
              "label": "Et si la réponse cite trois sources ?",
              "question": "La vérification est-elle faite ?",
              "why": "Une source peut ne pas exister ou ne pas dire cela. Ouvre-la et lis le passage."
            },
            "vi": {
              "label": "Nếu câu trả lời kèm ba nguồn thì sao?",
              "question": "Vậy là kiểm tra xong chưa?",
              "why": "Nguồn có thể không tồn tại hoặc không nói vậy. Hãy mở ra và đọc đoạn đó."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": true,
              "text": "No, open them and read",
              "translations": {
                "fr": {
                  "text": "Non, il faut les ouvrir"
                },
                "vi": {
                  "text": "Chưa, phải mở ra đọc"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "Yes, three is enough",
              "translations": {
                "fr": {
                  "text": "Oui, trois suffisent"
                },
                "vi": {
                  "text": "Rồi, ba nguồn là đủ"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "Yes, if they look serious",
              "translations": {
                "fr": {
                  "text": "Oui, si elles ont l’air sérieuses"
                },
                "vi": {
                  "text": "Rồi, nếu trông nghiêm túc"
                }
              }
            }
          ],
          "state": null
        },
        {
          "id": "ask-twice",
          "label": "What if two chatbots give the same answer?",
          "question": "Does that prove it?",
          "why": "They may have learned from the same pages, mistakes included. Look for a source that isn’t a chatbot.",
          "translations": {
            "fr": {
              "label": "Et si deux chatbots donnent la même réponse ?",
              "question": "Est-ce une preuve ?",
              "why": "Ils ont pu apprendre des mêmes pages, erreurs comprises. Cherche une source qui n’est pas un chatbot."
            },
            "vi": {
              "label": "Nếu hai chatbot trả lời giống nhau thì sao?",
              "question": "Điều đó có chứng minh không?",
              "why": "Chúng có thể học từ cùng trang web, kể cả lỗi sai. Hãy tìm nguồn không phải chatbot."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "Only if they are paid apps",
              "translations": {
                "fr": {
                  "text": "Seulement s’ils sont payants"
                },
                "vi": {
                  "text": "Chỉ khi là ứng dụng trả phí"
                }
              }
            },
            {
              "id": "b",
              "correct": true,
              "text": "No, they may share an error",
              "translations": {
                "fr": {
                  "text": "Non, ils peuvent partager une erreur"
                },
                "vi": {
                  "text": "Không, có thể cùng sai"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "Yes, two is proof",
              "translations": {
                "fr": {
                  "text": "Oui, deux, c’est une preuve"
                },
                "vi": {
                  "text": "Có, hai là bằng chứng"
                }
              }
            }
          ],
          "state": null
        }
      ],
      "recall": [
        {
          "id": "two-questions",
          "question": "Which two questions set your level of checking?",
          "why": "Stakes and ease of checking tell you where to spend your effort.",
          "translations": {
            "fr": {
              "question": "Quelles questions fixent ton niveau de vérification ?",
              "why": "L’enjeu et la facilité de vérifier disent où mettre ton effort."
            },
            "vi": {
              "question": "Hai câu hỏi nào quyết định mức kiểm tra?",
              "why": "Hậu quả và độ dễ kiểm tra cho biết nên dồn sức vào đâu."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "Is it new? Is it free?",
              "translations": {
                "fr": {
                  "text": "Est-ce récent ? Est-ce gratuit ?"
                },
                "vi": {
                  "text": "Có mới không? Có miễn phí không?"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "Is it long? Is it polite?",
              "translations": {
                "fr": {
                  "text": "Est-ce long ? Est-ce poli ?"
                },
                "vi": {
                  "text": "Có dài không? Có lịch sự không?"
                }
              }
            },
            {
              "id": "c",
              "correct": true,
              "text": "What if it’s wrong? Can I check it?",
              "translations": {
                "fr": {
                  "text": "Et si c’est faux ? Puis-je vérifier ?"
                },
                "vi": {
                  "text": "Sai thì sao? Kiểm tra được không?"
                }
              }
            }
          ]
        },
        {
          "id": "good-expert-use",
          "question": "What is a good use of AI before a doctor’s visit?",
          "why": "It helps you arrive prepared, and the decision stays with the doctor.",
          "translations": {
            "fr": {
              "question": "Quel bon usage de l’IA avant un rendez-vous médical ?",
              "why": "Elle t’aide à te préparer ; la décision revient au médecin."
            },
            "vi": {
              "question": "Dùng AI thế nào cho tốt trước khi đi khám?",
              "why": "Nó giúp em chuẩn bị, còn quyết định là của bác sĩ."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": true,
              "text": "Preparing questions to ask",
              "translations": {
                "fr": {
                  "text": "Préparer tes questions"
                },
                "vi": {
                  "text": "Chuẩn bị câu hỏi"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "Choosing your own treatment",
              "translations": {
                "fr": {
                  "text": "Choisir ton traitement"
                },
                "vi": {
                  "text": "Tự chọn cách điều trị"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "Skipping the visit",
              "translations": {
                "fr": {
                  "text": "Annuler le rendez-vous"
                },
                "vi": {
                  "text": "Bỏ buổi khám"
                }
              }
            }
          ]
        }
      ]
    },
    "practice": {
      "question": "AI gives you an answer here. What should you do with it?",
      "translations": {
        "fr": {
          "question": "L’IA te donne une réponse ici. Qu’en fais-tu ?"
        },
        "vi": {
          "question": "AI đưa ra câu trả lời ở đây. Em nên làm gì với nó?"
        }
      },
      "options": [
        {
          "id": "use",
          "text": "Use it",
          "means": "If it’s wrong, nothing bad happens",
          "translations": {
            "fr": {
              "text": "L’utiliser",
              "means": "Si c’est faux, rien de grave"
            },
            "vi": {
              "text": "Cứ dùng",
              "means": "Nếu sai cũng không sao"
            }
          }
        },
        {
          "id": "verify",
          "text": "Verify it",
          "means": "A fact or result you can check yourself",
          "translations": {
            "fr": {
              "text": "Vérifier",
              "means": "Un fait ou un résultat que tu peux vérifier"
            },
            "vi": {
              "text": "Kiểm chứng",
              "means": "Thông tin hoặc kết quả em tự kiểm tra được"
            }
          }
        },
        {
          "id": "expert",
          "text": "Ask an expert",
          "means": "Health, safety, law or a lot of money",
          "translations": {
            "fr": {
              "text": "Demander à un expert",
              "means": "Santé, sécurité, droit ou beaucoup d’argent"
            },
            "vi": {
              "text": "Hỏi chuyên gia",
              "means": "Sức khỏe, an toàn, pháp luật hoặc nhiều tiền"
            }
          }
        }
      ],
      "items": [
        {
          "id": "q1",
          "answer": "use",
          "hint": "What is the worst that could happen?",
          "text": "Three ways to start a thank-you card",
          "why": "You’ll rewrite it anyway, and nothing breaks.",
          "translations": {
            "fr": {
              "text": "Trois façons de commencer une carte de remerciement",
              "why": "Tu la réécriras de toute façon, sans risque.",
              "hint": "Que peut-il arriver de pire ?"
            },
            "vi": {
              "text": "Ba cách mở đầu thiệp cảm ơn",
              "why": "Đằng nào em cũng viết lại, chẳng hỏng gì.",
              "hint": "Tệ nhất là chuyện gì?"
            }
          }
        },
        {
          "id": "q2",
          "answer": "verify",
          "hint": "Can you check it quickly?",
          "text": "A book recommendation with an author you can’t find",
          "why": "It may be invented. Look in a library catalogue.",
          "translations": {
            "fr": {
              "text": "Un livre conseillé dont l’auteur est introuvable",
              "why": "Il est peut-être inventé. Consulte un catalogue de bibliothèque.",
              "hint": "Peux-tu vérifier vite ?"
            },
            "vi": {
              "text": "Gợi ý sách của tác giả em tìm không ra",
              "why": "Có thể là bịa. Tra danh mục thư viện.",
              "hint": "Em kiểm tra nhanh được không?"
            }
          }
        },
        {
          "id": "q3",
          "answer": "expert",
          "hint": "Could a mistake harm your health?",
          "text": "Chest pain and the chatbot says “probably stress”",
          "why": "Chest pain needs medical help straight away.",
          "translations": {
            "fr": {
              "text": "Douleur à la poitrine, et le chatbot dit « sûrement le stress »",
              "why": "Une douleur à la poitrine exige une aide médicale immédiate.",
              "hint": "Une erreur peut-elle nuire à ta santé ?"
            },
            "vi": {
              "text": "Đau ngực, chatbot bảo “chắc do căng thẳng”",
              "why": "Đau ngực cần được hỗ trợ y tế ngay.",
              "hint": "Nếu sai có hại sức khỏe không?"
            }
          }
        },
        {
          "id": "q4",
          "answer": "verify",
          "hint": null,
          "text": "The year a law changed, for a presentation",
          "why": "An official site settles it in a minute.",
          "translations": {
            "fr": {
              "text": "L’année où une loi a changé, pour un exposé",
              "why": "Un site officiel répond en une minute."
            },
            "vi": {
              "text": "Năm một luật thay đổi, để thuyết trình",
              "why": "Trang chính thức cho câu trả lời trong một phút."
            }
          }
        },
        {
          "id": "q5",
          "answer": "use",
          "hint": null,
          "text": "A silly riddle for your cousin",
          "why": "The only risk is a bad joke.",
          "translations": {
            "fr": {
              "text": "Une devinette rigolote pour ton cousin",
              "why": "Le seul risque est une mauvaise blague."
            },
            "vi": {
              "text": "Câu đố vui cho em họ",
              "why": "Rủi ro duy nhất là câu đùa nhạt."
            }
          }
        },
        {
          "id": "q6",
          "answer": "expert",
          "hint": null,
          "text": "Mixing cleaning products to get a stronger one",
          "why": "Some mixtures make poisonous gas. Follow the label or ask a professional.",
          "translations": {
            "fr": {
              "text": "Mélanger des produits ménagers pour plus d’efficacité",
              "why": "Certains mélanges dégagent un gaz toxique. Suis l’étiquette ou demande à un professionnel."
            },
            "vi": {
              "text": "Pha các chất tẩy rửa cho mạnh hơn",
              "why": "Một số hỗn hợp tạo khí độc. Làm theo nhãn hoặc hỏi người có chuyên môn."
            }
          }
        },
        {
          "id": "q7",
          "answer": "verify",
          "hint": null,
          "text": "Computer code that runs but that you don’t understand",
          "why": "Running isn’t the same as correct. Test it on cases you can work out by hand.",
          "translations": {
            "fr": {
              "text": "Du code qui marche mais que tu ne comprends pas",
              "why": "Marcher n’est pas être juste. Teste-le sur des cas calculables à la main."
            },
            "vi": {
              "text": "Đoạn mã chạy được nhưng em không hiểu",
              "why": "Chạy được chưa chắc đúng. Thử với trường hợp em tự tính được."
            }
          }
        },
        {
          "id": "q8",
          "answer": "expert",
          "hint": null,
          "text": "Whether your family should take a big loan",
          "why": "It depends on your situation and lasts for years. Talk to an adviser.",
          "translations": {
            "fr": {
              "text": "Ta famille doit-elle prendre un gros crédit ?",
              "why": "Ça dépend de votre situation et dure des années. Parlez à un conseiller."
            },
            "vi": {
              "text": "Gia đình em có nên vay khoản lớn không",
              "why": "Nó tùy hoàn cảnh và kéo dài nhiều năm. Hãy hỏi người tư vấn."
            }
          }
        }
      ]
    }
  },
  {
    "slug": "why-chatbots-make-things-up",
    "level": "high_school",
    "unit": 1,
    "number": 2,
    "mode": "next-word",
    "minutes": 12,
    "worked_example": null,
    "title": "Why chatbots make things up",
    "summary": "Build sentences from likely words and see a fluent, unchecked “fact” appear.",
    "goal": "Understand why a chatbot can sound sure and still be wrong.",
    "task": "Build 2 sentences, one word at a time. First pick likely words, then always the least likely. Ask yourself: did anybody check the fact?",
    "hook": "Ask about the first umbrella and a chatbot may give you a city and a year without a pause. Where did they come from?",
    "big_idea": "A language model is trained to continue text with likely words. Nothing in that step checks whether the sentence is true. When it has seen a fact many times, likely and true usually match. When facts are rare or missing, it still continues smoothly, and an invented detail sounds just like a real one. Some tools add search or checks, which helps but doesn’t remove the problem.",
    "mission": "Ask a chatbot for three books on a very narrow topic. Look each one up in a library catalogue. How many exist exactly as described?",
    "translations": {
      "fr": {
        "title": "Pourquoi les chatbots inventent",
        "summary": "Construis des phrases avec des mots probables et vois naître un « fait » jamais vérifié.",
        "goal": "Comprendre pourquoi un chatbot peut sembler sûr et se tromper.",
        "task": "Construis 2 phrases, mot par mot. D’abord avec des mots probables, puis toujours le moins probable. Demande-toi : quelqu’un a-t-il vérifié ?",
        "hook": "Demande qui a fait le premier parapluie : un chatbot peut donner une ville et une année sans hésiter. D’où viennent-elles ?",
        "big_idea": "Un modèle de langage est entraîné à continuer un texte avec des mots probables. Rien dans cette étape ne vérifie si la phrase est vraie. Si un fait est très fréquent, probable et vrai coïncident souvent. S’il est rare ou absent, le modèle continue quand même, et le détail inventé sonne comme un vrai. Certains outils ajoutent une recherche ou des contrôles : ça aide, sans tout régler.",
        "mission": "Demande à un chatbot trois livres sur un sujet très pointu. Cherche-les dans un catalogue de bibliothèque. Combien existent tels quels ?"
      },
      "vi": {
        "title": "Vì sao chatbot bịa chuyện",
        "summary": "Ghép câu từ những từ dễ xuất hiện và xem một “sự thật” chưa kiểm chứng ra đời.",
        "goal": "Hiểu vì sao chatbot nghe rất chắc chắn mà vẫn sai.",
        "task": "Ghép 2 câu, từng từ một. Câu đầu chọn từ dễ xảy ra, câu sau luôn chọn từ ít khả năng nhất. Tự hỏi: có ai kiểm tra sự thật không?",
        "hook": "Hỏi về chiếc ô đầu tiên, chatbot có thể nêu thành phố và năm không chút do dự. Chúng từ đâu ra?",
        "big_idea": "Mô hình ngôn ngữ được huấn luyện để viết tiếp bằng từ dễ xuất hiện. Bước đó không hề kiểm tra câu có đúng không. Nếu một sự thật xuất hiện nhiều lần, “dễ xuất hiện” và “đúng” thường trùng nhau. Khi sự thật hiếm hoặc thiếu, nó vẫn viết trôi chảy, và chi tiết bịa nghe y như thật. Một số công cụ thêm tìm kiếm hay kiểm tra, có ích nhưng không xóa hết vấn đề.",
        "mission": "Nhờ chatbot gợi ý ba cuốn sách về chủ đề rất hẹp. Tra từng cuốn trong danh mục thư viện. Có bao nhiêu cuốn tồn tại đúng như mô tả?"
      }
    },
    "activity": {
      "mode": "next-word",
      "words": [
        {
          "id": "first-umbrella",
          "text": "The first umbrella",
          "translations": {
            "fr": {
              "text": "Le premier parapluie"
            },
            "vi": {
              "text": "Chiếc ô đầu tiên"
            }
          }
        },
        {
          "id": "was-invented",
          "text": "was invented",
          "translations": {
            "fr": {
              "text": "a été inventé"
            },
            "vi": {
              "text": "được phát minh"
            }
          }
        },
        {
          "id": "was-sold",
          "text": "was sold",
          "translations": {
            "fr": {
              "text": "a été vendu"
            },
            "vi": {
              "text": "được bán"
            }
          }
        },
        {
          "id": "was-painted",
          "text": "was painted",
          "translations": {
            "fr": {
              "text": "a été peint"
            },
            "vi": {
              "text": "được sơn màu"
            }
          }
        },
        {
          "id": "in-paris",
          "text": "in Paris",
          "translations": {
            "fr": {
              "text": "à Paris"
            },
            "vi": {
              "text": "ở Paris"
            }
          }
        },
        {
          "id": "in-london",
          "text": "in London",
          "translations": {
            "fr": {
              "text": "à Londres"
            },
            "vi": {
              "text": "ở London"
            }
          }
        },
        {
          "id": "in-rome",
          "text": "in Rome",
          "translations": {
            "fr": {
              "text": "à Rome"
            },
            "vi": {
              "text": "ở Rome"
            }
          }
        },
        {
          "id": "in-1715",
          "text": "in 1715",
          "translations": {
            "fr": {
              "text": "en 1715"
            },
            "vi": {
              "text": "vào năm 1715"
            }
          }
        },
        {
          "id": "by-tailor",
          "text": "by a tailor",
          "translations": {
            "fr": {
              "text": "par un tailleur"
            },
            "vi": {
              "text": "bởi một thợ may"
            }
          }
        },
        {
          "id": "for-queen",
          "text": "for a queen",
          "translations": {
            "fr": {
              "text": "pour une reine"
            },
            "vi": {
              "text": "cho một nữ hoàng"
            }
          }
        }
      ],
      "table": [
        {
          "word": "first-umbrella",
          "next": [
            {
              "word": "was-invented",
              "percent": 71
            },
            {
              "word": "was-sold",
              "percent": 20
            },
            {
              "word": "was-painted",
              "percent": 9
            }
          ]
        },
        {
          "word": "was-invented",
          "next": [
            {
              "word": "in-paris",
              "percent": 48
            },
            {
              "word": "in-london",
              "percent": 33
            },
            {
              "word": "in-rome",
              "percent": 19
            }
          ]
        },
        {
          "word": "was-sold",
          "next": [
            {
              "word": "in-london",
              "percent": 52
            },
            {
              "word": "in-paris",
              "percent": 37
            },
            {
              "word": "in-rome",
              "percent": 11
            }
          ]
        },
        {
          "word": "was-painted",
          "next": [
            {
              "word": "in-rome",
              "percent": 46
            },
            {
              "word": "in-paris",
              "percent": 34
            },
            {
              "word": "in-london",
              "percent": 20
            }
          ]
        },
        {
          "word": "in-paris",
          "next": [
            {
              "word": "in-1715",
              "percent": 44
            },
            {
              "word": "by-tailor",
              "percent": 36
            },
            {
              "word": "for-queen",
              "percent": 20
            }
          ]
        },
        {
          "word": "in-london",
          "next": [
            {
              "word": "by-tailor",
              "percent": 45
            },
            {
              "word": "in-1715",
              "percent": 38
            },
            {
              "word": "for-queen",
              "percent": 17
            }
          ]
        },
        {
          "word": "in-rome",
          "next": [
            {
              "word": "for-queen",
              "percent": 50
            },
            {
              "word": "by-tailor",
              "percent": 30
            },
            {
              "word": "in-1715",
              "percent": 20
            }
          ]
        }
      ],
      "sentences": [
        {
          "id": "likely",
          "kind": "likely",
          "start": "first-umbrella",
          "length": 3
        },
        {
          "id": "unlikely",
          "kind": "unlikely",
          "start": "first-umbrella",
          "length": 3
        }
      ]
    },
    "learning": {
      "prediction": {
        "id": "guess",
        "question": "You finish a smooth sentence about the first umbrella. What do you know about it?",
        "why": "Percentages say what usually follows, not what happened. All your sentences sound fine and nobody checked any of them.",
        "translations": {
          "fr": {
            "question": "Tu termines une phrase fluide sur le premier parapluie. Que sais-tu d’elle ?",
            "why": "Les pourcentages disent ce qui suit d’habitude, pas ce qui s’est passé. Toutes tes phrases sonnent bien et aucune n’a été vérifiée."
          },
          "vi": {
            "question": "Em ghép xong một câu trôi chảy về chiếc ô đầu tiên. Em biết gì về nó?",
            "why": "Phần trăm cho biết từ nào thường đi tiếp, không phải chuyện gì đã xảy ra. Câu nào nghe cũng ổn mà chưa ai kiểm chứng."
          }
        },
        "options": [
          {
            "id": "a",
            "correct": false,
            "text": "That an expert wrote it",
            "translations": {
              "fr": {
                "text": "Qu’un expert l’a écrite"
              },
              "vi": {
                "text": "Chuyên gia đã viết ra nó"
              }
            }
          },
          {
            "id": "b",
            "correct": true,
            "text": "Only that its words often go together",
            "translations": {
              "fr": {
                "text": "Seulement que ses mots vont souvent ensemble"
              },
              "vi": {
                "text": "Chỉ là các từ hay đi cùng nhau"
              }
            }
          },
          {
            "id": "c",
            "correct": false,
            "text": "That it is true",
            "translations": {
              "fr": {
                "text": "Qu’elle est vraie"
              },
              "vi": {
                "text": "Nó là sự thật"
              }
            }
          }
        ]
      },
      "what_ifs": [
        {
          "id": "top-word",
          "label": "What if it always takes the top word?",
          "question": "Is the sentence now true?",
          "why": "The likeliest wording can still be false. Likely describes the text it learned from, not the world.",
          "translations": {
            "fr": {
              "label": "Et s’il prend toujours le mot le plus probable ?",
              "question": "La phrase devient-elle vraie ?",
              "why": "La formulation la plus probable peut être fausse. « Probable » décrit les textes appris, pas le monde."
            },
            "vi": {
              "label": "Nếu nó luôn chọn từ đứng đầu thì sao?",
              "question": "Câu đó có thành đúng không?",
              "why": "Cách viết dễ xuất hiện nhất vẫn có thể sai. “Dễ xuất hiện” là nói về văn bản nó học, không phải thế giới."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "Yes, completely",
              "translations": {
                "fr": {
                  "text": "Oui, entièrement"
                },
                "vi": {
                  "text": "Có, hoàn toàn"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "Yes, 71% true",
              "translations": {
                "fr": {
                  "text": "Oui, vraie à 71 %"
                },
                "vi": {
                  "text": "Có, đúng 71%"
                }
              }
            },
            {
              "id": "c",
              "correct": true,
              "text": "Not necessarily",
              "translations": {
                "fr": {
                  "text": "Pas forcément"
                },
                "vi": {
                  "text": "Chưa chắc"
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
                  "was-invented",
                  "in-paris",
                  "in-1715"
                ]
              },
              {
                "sentence": "unlikely",
                "words": []
              }
            ]
          }
        },
        {
          "id": "give-document",
          "label": "What if you give it a reliable article and ask about that?",
          "question": "What changes?",
          "why": "Good material makes true words likelier. It can still misread, so compare its answer with the article.",
          "translations": {
            "fr": {
              "label": "Et si tu lui donnes un article fiable à exploiter ?",
              "question": "Qu’est-ce qui change ?",
              "why": "Un bon document rend les mots vrais plus probables. Il peut encore mal lire : compare avec l’article."
            },
            "vi": {
              "label": "Nếu em đưa nó một bài viết đáng tin và hỏi về bài đó?",
              "question": "Điều gì thay đổi?",
              "why": "Tài liệu tốt khiến từ đúng dễ xuất hiện hơn. Nó vẫn có thể hiểu sai nên hãy đối chiếu với bài viết."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": true,
              "text": "Fewer inventions, still check",
              "translations": {
                "fr": {
                  "text": "Moins d’inventions, mais vérifie"
                },
                "vi": {
                  "text": "Ít bịa hơn, vẫn cần kiểm tra"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "It can’t be wrong now",
              "translations": {
                "fr": {
                  "text": "Il ne peut plus se tromper"
                },
                "vi": {
                  "text": "Giờ không thể sai"
                }
              }
            },
            {
              "id": "c",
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
          "state": null
        }
      ],
      "recall": [
        {
          "id": "why-invent",
          "question": "Why can a chatbot invent a date?",
          "why": "A date fits there, so it writes one, known or not.",
          "translations": {
            "fr": {
              "question": "Pourquoi un chatbot peut-il inventer une date ?",
              "why": "Une date convient à cet endroit : il en écrit une, connue ou non."
            },
            "vi": {
              "question": "Vì sao chatbot có thể bịa ra một mốc thời gian?",
              "why": "Chỗ đó hợp với một mốc thời gian nên nó viết ra, dù biết hay không."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "It wants to trick you",
              "translations": {
                "fr": {
                  "text": "Il veut te tromper"
                },
                "vi": {
                  "text": "Nó muốn lừa em"
                }
              }
            },
            {
              "id": "b",
              "correct": true,
              "text": "It writes what is likely, not what is checked",
              "translations": {
                "fr": {
                  "text": "Il écrit le probable, pas le vérifié"
                },
                "vi": {
                  "text": "Nó viết điều dễ xuất hiện, không phải điều đã kiểm chứng"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "It remembers the event badly",
              "translations": {
                "fr": {
                  "text": "Il s’en souvient mal"
                },
                "vi": {
                  "text": "Nó nhớ nhầm sự kiện"
                }
              }
            }
          ]
        },
        {
          "id": "when-risk",
          "question": "When is invention most likely?",
          "why": "Rare topics leave few patterns to follow, so gaps get filled.",
          "translations": {
            "fr": {
              "question": "Quand l’invention est-elle la plus probable ?",
              "why": "Les sujets rares laissent peu de régularités : les trous sont comblés."
            },
            "vi": {
              "question": "Khi nào nó dễ bịa nhất?",
              "why": "Chủ đề hiếm có ít quy luật để theo nên chỗ trống bị lấp bừa."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "Short greetings",
              "translations": {
                "fr": {
                  "text": "Salutations courtes"
                },
                "vi": {
                  "text": "Lời chào ngắn"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "Very common facts",
              "translations": {
                "fr": {
                  "text": "Faits très connus"
                },
                "vi": {
                  "text": "Sự thật rất phổ biến"
                }
              }
            },
            {
              "id": "c",
              "correct": true,
              "text": "Rare topics and exact details",
              "translations": {
                "fr": {
                  "text": "Sujets rares et détails précis"
                },
                "vi": {
                  "text": "Chủ đề hiếm và chi tiết cụ thể"
                }
              }
            }
          ]
        }
      ]
    },
    "practice": {
      "question": "You send this to a chatbot with no web search. How likely is it to make something up?",
      "translations": {
        "fr": {
          "question": "Tu envoies ça à un chatbot sans recherche web. Risque-t-il d’inventer ?"
        },
        "vi": {
          "question": "Em gửi câu này cho chatbot không tìm kiếm web. Nó có dễ bịa không?"
        }
      },
      "options": [
        {
          "id": "high",
          "text": "High risk of invention",
          "means": "Rare, local, very recent or exact details",
          "translations": {
            "fr": {
              "text": "Gros risque d’invention",
              "means": "Détails rares, locaux, très récents ou précis"
            },
            "vi": {
              "text": "Dễ bịa",
              "means": "Chi tiết hiếm, ở địa phương, rất mới hoặc cần chính xác"
            }
          }
        },
        {
          "id": "low",
          "text": "Lower risk",
          "means": "A well-known fact, your own text, or free ideas",
          "translations": {
            "fr": {
              "text": "Risque plus faible",
              "means": "Un fait très connu, ton propre texte ou des idées libres"
            },
            "vi": {
              "text": "Ít bịa hơn",
              "means": "Điều ai cũng biết, văn bản em đưa, hoặc ý tưởng tự do"
            }
          }
        }
      ],
      "items": [
        {
          "id": "q1",
          "answer": "high",
          "hint": "Is it a rare, exact detail?",
          "text": "“Give me the page number of that quote”",
          "why": "An exact number it has probably never seen.",
          "translations": {
            "fr": {
              "text": "« Donne-moi la page de cette citation »",
              "why": "Un nombre précis qu’il n’a sans doute jamais vu.",
              "hint": "Est-ce un détail rare et précis ?"
            },
            "vi": {
              "text": "“Cho tớ số trang của câu trích đó”",
              "why": "Một con số cụ thể mà có lẽ nó chưa từng thấy.",
              "hint": "Đó có phải chi tiết hiếm và cụ thể không?"
            }
          }
        },
        {
          "id": "q2",
          "answer": "low",
          "hint": "Has this been written many times?",
          "text": "“What is the capital of Japan?”",
          "why": "It appears in countless texts, so likely and true match.",
          "translations": {
            "fr": {
              "text": "« Quelle est la capitale du Japon ? »",
              "why": "On le lit partout : probable et vrai coïncident.",
              "hint": "A-t-on souvent écrit cela ?"
            },
            "vi": {
              "text": "“Thủ đô Nhật Bản là gì?”",
              "why": "Có trong vô số văn bản nên dễ xuất hiện cũng là đúng.",
              "hint": "Điều này có được viết nhiều lần không?"
            }
          }
        },
        {
          "id": "q3",
          "answer": "high",
          "hint": "Do five of these even exist?",
          "text": "“List five studies about sleep in my town”",
          "why": "Few or none exist, but a list of five is easy to write.",
          "translations": {
            "fr": {
              "text": "« Cite cinq études sur le sommeil dans ma ville »",
              "why": "Il en existe peu, mais une liste de cinq s’écrit facilement.",
              "hint": "En existe-t-il seulement cinq ?"
            },
            "vi": {
              "text": "“Kể năm nghiên cứu về giấc ngủ ở thị trấn của tớ”",
              "why": "Có rất ít hoặc không có, nhưng viết ra danh sách năm cái thì dễ.",
              "hint": "Có đủ năm cái như vậy không?"
            }
          }
        },
        {
          "id": "q4",
          "answer": "low",
          "hint": null,
          "text": "“Rewrite this paragraph in simpler words”",
          "why": "The facts are in front of it. Still compare the two versions.",
          "translations": {
            "fr": {
              "text": "« Réécris ce paragraphe plus simplement »",
              "why": "Les faits sont sous ses yeux. Compare quand même les versions."
            },
            "vi": {
              "text": "“Viết lại đoạn này đơn giản hơn”",
              "why": "Thông tin có sẵn trước mắt nó. Vẫn nên so hai bản."
            }
          }
        },
        {
          "id": "q5",
          "answer": "high",
          "hint": null,
          "text": "“What did my local newspaper say yesterday?”",
          "why": "Without a live search it can’t know, but it may still answer.",
          "translations": {
            "fr": {
              "text": "« Que disait mon journal local hier ? »",
              "why": "Sans recherche en direct, il ne peut pas le savoir, mais il peut répondre quand même."
            },
            "vi": {
              "text": "“Hôm qua báo địa phương tớ viết gì?”",
              "why": "Không tìm kiếm trực tiếp thì nó không thể biết, nhưng vẫn có thể trả lời."
            }
          }
        },
        {
          "id": "q6",
          "answer": "high",
          "hint": null,
          "text": "“Who won the 1974 chess cup at my school?”",
          "why": "Almost nobody has written about it, so a name would be a guess.",
          "translations": {
            "fr": {
              "text": "« Qui a gagné la coupe d’échecs 1974 de mon lycée ? »",
              "why": "Presque personne n’en a parlé : un nom serait une supposition."
            },
            "vi": {
              "text": "“Ai vô địch cờ vua trường tớ năm 1974?”",
              "why": "Hầu như chưa ai viết về điều này nên cái tên chỉ là đoán."
            }
          }
        },
        {
          "id": "q7",
          "answer": "low",
          "hint": null,
          "text": "“Suggest names for a board game”",
          "why": "Inventing is the task here.",
          "translations": {
            "fr": {
              "text": "« Propose des noms pour un jeu de société »",
              "why": "Ici, inventer est justement la tâche."
            },
            "vi": {
              "text": "“Gợi ý tên cho một trò chơi cờ bàn”",
              "why": "Ở đây bịa ra chính là nhiệm vụ."
            }
          }
        },
        {
          "id": "q8",
          "answer": "high",
          "hint": null,
          "text": "“Give me a link that proves it”",
          "why": "A web address is easy to imitate. Click it and read.",
          "translations": {
            "fr": {
              "text": "« Donne-moi un lien qui le prouve »",
              "why": "Une adresse web s’imite facilement. Clique et lis."
            },
            "vi": {
              "text": "“Cho tớ đường link chứng minh”",
              "why": "Địa chỉ web rất dễ bắt chước. Hãy bấm vào và đọc."
            }
          }
        }
      ]
    }
  },
  {
    "slug": "study-partner",
    "level": "high_school",
    "unit": 2,
    "number": 3,
    "mode": "sequence",
    "minutes": 12,
    "worked_example": null,
    "title": "Study partner",
    "summary": "Build a revision plan where AI asks and you remember.",
    "goal": "Revise so that you remember, with AI asking the questions.",
    "task": "Put the 7 steps of Linh’s revision plan in order. Press Run to find the step that is too early.",
    "hook": "Linh reads AI summaries for three hours and feels ready. Next day, she can’t recall half of it. What was missing?",
    "big_idea": "Rereading feels good because the text looks familiar, but familiar isn’t the same as remembered. Memory grows when you pull an answer out of your own head, find the gap, and come back after a delay. AI can quiz you, give feedback and vary the questions. It can’t do the remembering for you.",
    "mission": "Revise one topic with this plan and another by rereading, for the same time. Two days later, test yourself on both. Which stayed?",
    "translations": {
      "fr": {
        "title": "Partenaire de révision",
        "summary": "Construis un plan de révision où l’IA interroge et toi, tu te souviens.",
        "goal": "Réviser pour retenir, avec l’IA qui pose les questions.",
        "task": "Mets les 7 étapes du plan de révision de Linh dans l’ordre. Appuie sur Lancer pour trouver l’étape qui vient trop tôt.",
        "hook": "Linh lit des résumés d’IA pendant trois heures et se sent prête. Le lendemain, la moitié a disparu. Que manquait-il ?",
        "big_idea": "Relire rassure, car le texte paraît familier, mais familier ne veut pas dire retenu. La mémoire se renforce quand tu retrouves la réponse de tête, repères le trou et y reviens plus tard. L’IA peut t’interroger, te corriger et varier les questions. Elle ne peut pas se souvenir à ta place.",
        "mission": "Révise un sujet avec ce plan et un autre en relisant, pendant la même durée. Deux jours après, teste-toi sur les deux. Lequel est resté ?"
      },
      "vi": {
        "title": "Bạn đồng hành ôn tập",
        "summary": "Lập kế hoạch ôn tập trong đó AI hỏi còn em nhớ lại.",
        "goal": "Ôn tập để nhớ lâu, với AI là người đặt câu hỏi.",
        "task": "Xếp 7 bước ôn tập của Linh theo thứ tự. Bấm Chạy để tìm bước nào làm quá sớm.",
        "hook": "Linh đọc tóm tắt của AI suốt ba tiếng và thấy sẵn sàng. Hôm sau quên mất một nửa. Thiếu điều gì?",
        "big_idea": "Đọc lại thấy yên tâm vì chữ nghĩa quen thuộc, nhưng quen không có nghĩa là nhớ. Trí nhớ mạnh lên khi em tự lục ra câu trả lời, tìm chỗ hổng và quay lại sau một thời gian. AI có thể đố, góp ý và đổi câu hỏi. Nó không thể nhớ hộ em.",
        "mission": "Ôn một chủ đề theo kế hoạch này và một chủ đề bằng cách đọc lại, cùng thời lượng. Hai ngày sau tự kiểm tra cả hai. Cái nào còn nhớ?"
      }
    },
    "activity": {
      "mode": "sequence",
      "steps": [
        {
          "id": "quiz",
          "needs": [
            "recall"
          ],
          "label": "Ask AI to quiz you, one question at a time",
          "fail": "Find out first what you can say without help.",
          "translations": {
            "fr": {
              "label": "Demander à l’IA de t’interroger, une question à la fois",
              "fail": "Vois d’abord ce que tu sais dire sans aide."
            },
            "vi": {
              "label": "Nhờ AI đố, mỗi lần một câu",
              "fail": "Trước tiên hãy xem em tự nói được gì khi không có trợ giúp."
            }
          }
        },
        {
          "id": "space",
          "needs": [
            "explain"
          ],
          "label": "Come back in two days and test yourself again",
          "fail": "Come back to what? Make sure you can explain it today.",
          "translations": {
            "fr": {
              "label": "Revenir dans deux jours et te retester",
              "fail": "Revenir à quoi ? Assure-toi de savoir l’expliquer aujourd’hui."
            },
            "vi": {
              "label": "Hai ngày sau quay lại tự kiểm tra",
              "fail": "Quay lại cái gì? Hôm nay hãy chắc chắn em giải thích được đã."
            }
          }
        },
        {
          "id": "read",
          "needs": [],
          "label": "Read the chapter in your own book",
          "fail": "No book found.",
          "translations": {
            "fr": {
              "label": "Lire le chapitre dans ton manuel",
              "fail": "Manuel introuvable."
            },
            "vi": {
              "label": "Đọc chương sách của em",
              "fail": "Không thấy sách."
            }
          }
        },
        {
          "id": "check",
          "needs": [
            "quiz"
          ],
          "label": "Check the quiz answers against the book",
          "fail": "There are no quiz answers to check yet.",
          "translations": {
            "fr": {
              "label": "Vérifier les réponses du quiz avec le manuel",
              "fail": "Il n’y a pas encore de réponses à vérifier."
            },
            "vi": {
              "label": "Đối chiếu đáp án với sách",
              "fail": "Chưa có đáp án nào để đối chiếu."
            }
          }
        },
        {
          "id": "explain",
          "needs": [
            "fix-gaps"
          ],
          "label": "Explain the topic aloud, without notes",
          "fail": "You would be explaining your mistakes too. Fix the gaps first.",
          "translations": {
            "fr": {
              "label": "Expliquer le sujet à voix haute, sans notes",
              "fail": "Tu expliquerais aussi tes erreurs. Comble d’abord les trous."
            },
            "vi": {
              "label": "Giải thích thành lời, không nhìn ghi chú",
              "fail": "Em sẽ giải thích luôn cả chỗ sai. Sửa lỗ hổng trước."
            }
          }
        },
        {
          "id": "recall",
          "needs": [
            "read"
          ],
          "label": "Close the book and write what you remember",
          "fail": "There is nothing to remember yet. Read first.",
          "translations": {
            "fr": {
              "label": "Fermer le livre et écrire ce que tu as retenu",
              "fail": "Il n’y a encore rien à retenir. Lis d’abord."
            },
            "vi": {
              "label": "Gập sách và viết ra điều em nhớ",
              "fail": "Chưa có gì để nhớ. Đọc trước đã."
            }
          }
        },
        {
          "id": "fix-gaps",
          "needs": [
            "check"
          ],
          "label": "Go back to the parts you missed",
          "fail": "Which parts? Check your answers first.",
          "translations": {
            "fr": {
              "label": "Revenir sur ce que tu as raté",
              "fail": "Quelles parties ? Vérifie d’abord tes réponses."
            },
            "vi": {
              "label": "Xem lại phần em bỏ sót",
              "fail": "Phần nào? Hãy đối chiếu đáp án trước."
            }
          }
        }
      ],
      "goal": [
        "read",
        "recall",
        "quiz",
        "check",
        "fix-gaps",
        "explain",
        "space"
      ],
      "unfinished": "The plan stops before the memory has time to settle.",
      "success": "Linh recalls it two days later, without the book and without AI.",
      "translations": {
        "fr": {
          "unfinished": "Le plan s’arrête avant que la mémoire se fixe.",
          "success": "Linh s’en souvient deux jours plus tard, sans livre ni IA."
        },
        "vi": {
          "unfinished": "Kế hoạch dừng trước khi trí nhớ kịp ổn định.",
          "success": "Hai ngày sau Linh vẫn nhớ mà không cần sách hay AI."
        }
      }
    },
    "learning": {
      "prediction": {
        "id": "guess",
        "question": "Which hour of study will help Linh most next week?",
        "why": "Studies in real classrooms find that quizzing yourself and spreading practice out beat rereading. It feels harder, and that effort is the point.",
        "translations": {
          "fr": {
            "question": "Quelle heure de travail aidera le plus Linh la semaine prochaine ?",
            "why": "Des études en classe montrent que s’interroger et espacer bat la relecture. C’est plus dur, et c’est cet effort qui compte."
          },
          "vi": {
            "question": "Một giờ học nào giúp Linh nhiều nhất vào tuần sau?",
            "why": "Nghiên cứu trong lớp học thật cho thấy tự kiểm tra và ôn giãn cách hiệu quả hơn đọc lại. Cảm giác khó hơn, và chính nỗ lực đó mới có ích."
          }
        },
        "options": [
          {
            "id": "a",
            "correct": true,
            "text": "Answering questions from memory",
            "translations": {
              "fr": {
                "text": "Répondre de mémoire"
              },
              "vi": {
                "text": "Trả lời câu hỏi bằng trí nhớ"
              }
            }
          },
          {
            "id": "b",
            "correct": false,
            "text": "Highlighting the book",
            "translations": {
              "fr": {
                "text": "Surligner le livre"
              },
              "vi": {
                "text": "Tô màu trong sách"
              }
            }
          },
          {
            "id": "c",
            "correct": false,
            "text": "Rereading an AI summary",
            "translations": {
              "fr": {
                "text": "Relire un résumé d’IA"
              },
              "vi": {
                "text": "Đọc lại bản tóm tắt của AI"
              }
            }
          }
        ]
      },
      "what_ifs": [
        {
          "id": "skip-recall",
          "label": "What if Linh starts with the AI quiz?",
          "question": "Where does this plan stop?",
          "why": "The plan stops at the quiz. Here, a first try alone comes before help, so that she sees what is really hers.",
          "translations": {
            "fr": {
              "label": "Et si Linh commence par le quiz de l’IA ?",
              "question": "Où le plan s’arrête-t-il ?",
              "why": "Le plan s’arrête au quiz. Ici, on essaie d’abord seul, pour voir ce qu’on sait vraiment."
            },
            "vi": {
              "label": "Nếu Linh bắt đầu luôn bằng bài đố của AI thì sao?",
              "question": "Kế hoạch dừng ở đâu?",
              "why": "Kế hoạch dừng ở bài đố. Ở đây phải tự thử trước khi nhận trợ giúp để biết mình thật sự nắm được gì."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "It doesn’t stop",
              "translations": {
                "fr": {
                  "text": "Il ne s’arrête pas"
                },
                "vi": {
                  "text": "Không dừng"
                }
              }
            },
            {
              "id": "b",
              "correct": true,
              "text": "At the quiz",
              "translations": {
                "fr": {
                  "text": "Au quiz"
                },
                "vi": {
                  "text": "Ở bài đố"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "At the reading",
              "translations": {
                "fr": {
                  "text": "À la lecture"
                },
                "vi": {
                  "text": "Ở bước đọc"
                }
              }
            }
          ],
          "state": {
            "mode": "sequence",
            "program": [
              "read",
              "quiz",
              "check"
            ],
            "runs": [
              [
                "read",
                "quiz",
                "check"
              ]
            ]
          }
        },
        {
          "id": "one-night",
          "label": "What if she does all seven steps in one night?",
          "question": "What is lost?",
          "why": "Returning after some forgetting strengthens memory, and sleep helps it settle.",
          "translations": {
            "fr": {
              "label": "Et si elle fait les sept étapes en une nuit ?",
              "question": "Qu’est-ce qui est perdu ?",
              "why": "Revenir après avoir un peu oublié renforce la mémoire, et dormir aide à la fixer."
            },
            "vi": {
              "label": "Nếu Linh làm cả bảy bước trong một đêm?",
              "question": "Mất điều gì?",
              "why": "Quay lại sau khi đã quên bớt giúp nhớ lâu hơn, và giấc ngủ giúp củng cố trí nhớ."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "Only battery",
              "translations": {
                "fr": {
                  "text": "Seulement la batterie"
                },
                "vi": {
                  "text": "Chỉ tốn pin"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "Nothing",
              "translations": {
                "fr": {
                  "text": "Rien"
                },
                "vi": {
                  "text": "Không mất gì"
                }
              }
            },
            {
              "id": "c",
              "correct": true,
              "text": "The benefit of spacing",
              "translations": {
                "fr": {
                  "text": "Le bénéfice de l’espacement"
                },
                "vi": {
                  "text": "Lợi ích của việc ôn giãn cách"
                }
              }
            }
          ],
          "state": null
        }
      ],
      "recall": [
        {
          "id": "familiar",
          "question": "Why can rereading fool you?",
          "why": "Recognising a page is much easier than producing the answer alone.",
          "translations": {
            "fr": {
              "question": "Pourquoi relire peut-il tromper ?",
              "why": "Reconnaître une page est bien plus facile que retrouver la réponse seul."
            },
            "vi": {
              "question": "Vì sao đọc lại dễ đánh lừa em?",
              "why": "Nhận ra trang sách dễ hơn nhiều so với tự nghĩ ra đáp án."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": true,
              "text": "Familiar feels like known",
              "translations": {
                "fr": {
                  "text": "Familier semble su"
                },
                "vi": {
                  "text": "Quen nên tưởng là biết"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "It hurts your eyes",
              "translations": {
                "fr": {
                  "text": "Ça abîme les yeux"
                },
                "vi": {
                  "text": "Nó hại mắt"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "Books are out of date",
              "translations": {
                "fr": {
                  "text": "Les livres sont dépassés"
                },
                "vi": {
                  "text": "Sách đã lỗi thời"
                }
              }
            }
          ]
        },
        {
          "id": "ai-role",
          "question": "What is AI’s best role in revision?",
          "why": "Let it ask and respond, while you do the recalling.",
          "translations": {
            "fr": {
              "question": "Quel est le meilleur rôle de l’IA en révision ?",
              "why": "Elle interroge et réagit ; toi, tu te souviens."
            },
            "vi": {
              "question": "Vai trò tốt nhất của AI khi ôn tập?",
              "why": "Để nó hỏi và phản hồi, còn em tự nhớ lại."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "Writing your notes",
              "translations": {
                "fr": {
                  "text": "Écrire tes notes"
                },
                "vi": {
                  "text": "Ghi chép hộ em"
                }
              }
            },
            {
              "id": "b",
              "correct": true,
              "text": "Asking you questions",
              "translations": {
                "fr": {
                  "text": "Te poser des questions"
                },
                "vi": {
                  "text": "Đặt câu hỏi cho em"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "Remembering for you",
              "translations": {
                "fr": {
                  "text": "Se souvenir pour toi"
                },
                "vi": {
                  "text": "Nhớ hộ em"
                }
              }
            }
          ]
        }
      ]
    },
    "practice": {
      "question": "Does this way of studying help you remember?",
      "translations": {
        "fr": {
          "question": "Cette façon d’étudier t’aide-t-elle à retenir ?"
        },
        "vi": {
          "question": "Cách học này có giúp em nhớ lâu không?"
        }
      },
      "options": [
        {
          "id": "strong",
          "text": "Builds memory",
          "means": "You pull the answer from your own memory, or space it out",
          "translations": {
            "fr": {
              "text": "Renforce la mémoire",
              "means": "Tu cherches la réponse dans ta mémoire, ou tu espaces"
            },
            "vi": {
              "text": "Giúp nhớ lâu",
              "means": "Em tự nhớ lại câu trả lời, hoặc học giãn cách"
            }
          }
        },
        {
          "id": "weak",
          "text": "Feels good, teaches little",
          "means": "You only watch, read or copy",
          "translations": {
            "fr": {
              "text": "Rassure, apprend peu",
              "means": "Tu ne fais que regarder, lire ou copier"
            },
            "vi": {
              "text": "Dễ chịu nhưng học ít",
              "means": "Em chỉ xem, đọc hoặc chép"
            }
          }
        }
      ],
      "items": [
        {
          "id": "q1",
          "answer": "strong",
          "hint": "Do you have to pull it from memory?",
          "text": "Doing last month’s problems again, mixed with new ones",
          "why": "Mixing makes you choose the method, not just repeat it.",
          "translations": {
            "fr": {
              "text": "Refaire des exercices du mois dernier mêlés à des nouveaux",
              "why": "Mélanger t’oblige à choisir la méthode, pas juste à répéter.",
              "hint": "Dois-tu le retrouver de tête ?"
            },
            "vi": {
              "text": "Làm lại bài tháng trước xen với bài mới",
              "why": "Trộn bài buộc em phải chọn cách giải chứ không chỉ lặp lại.",
              "hint": "Em có phải tự nhớ ra không?"
            }
          }
        },
        {
          "id": "q2",
          "answer": "weak",
          "hint": "Who decides what matters?",
          "text": "Asking AI for a shorter and shorter summary",
          "why": "AI does the sorting of what matters, and that is the useful part.",
          "translations": {
            "fr": {
              "text": "Demander un résumé de plus en plus court à l’IA",
              "why": "C’est l’IA qui trie l’important, or c’est la partie utile.",
              "hint": "Qui décide de l’important ?"
            },
            "vi": {
              "text": "Nhờ AI tóm tắt ngắn dần ngắn dần",
              "why": "AI chọn lọc điều quan trọng, mà đó mới là phần có ích.",
              "hint": "Ai quyết định điều gì quan trọng?"
            }
          }
        },
        {
          "id": "q3",
          "answer": "strong",
          "hint": "Is there effort before the answer?",
          "text": "Answering before you look at the options",
          "why": "You recall first, then check.",
          "translations": {
            "fr": {
              "text": "Répondre avant de regarder les choix",
              "why": "Tu te rappelles d’abord, puis tu vérifies.",
              "hint": "Y a-t-il un effort avant la réponse ?"
            },
            "vi": {
              "text": "Tự trả lời trước khi nhìn các lựa chọn",
              "why": "Em nhớ lại trước rồi kiểm tra.",
              "hint": "Có nỗ lực trước khi thấy đáp án không?"
            }
          }
        },
        {
          "id": "q4",
          "answer": "weak",
          "hint": null,
          "text": "Watching a solution video without pausing",
          "why": "Following somebody’s steps feels like knowing them.",
          "translations": {
            "fr": {
              "text": "Regarder une vidéo de correction sans pause",
              "why": "Suivre les étapes d’un autre donne l’illusion de savoir."
            },
            "vi": {
              "text": "Xem video giải bài không dừng lại",
              "why": "Theo bước của người khác tạo cảm giác là mình đã biết."
            }
          }
        },
        {
          "id": "q5",
          "answer": "strong",
          "hint": null,
          "text": "Teaching a friend and hearing their questions",
          "why": "Their questions uncover gaps you didn’t see.",
          "translations": {
            "fr": {
              "text": "Expliquer à un ami et écouter ses questions",
              "why": "Ses questions révèlent des trous invisibles pour toi."
            },
            "vi": {
              "text": "Giảng cho bạn và nghe bạn hỏi",
              "why": "Câu hỏi của bạn lộ ra lỗ hổng em không thấy."
            }
          }
        },
        {
          "id": "q6",
          "answer": "strong",
          "hint": null,
          "text": "Writing why a wrong answer was wrong",
          "why": "Explaining the error stops it from coming back.",
          "translations": {
            "fr": {
              "text": "Écrire pourquoi une réponse était fausse",
              "why": "Expliquer l’erreur évite qu’elle revienne."
            },
            "vi": {
              "text": "Viết ra vì sao đáp án sai lại sai",
              "why": "Giải thích lỗi sai giúp em không lặp lại."
            }
          }
        },
        {
          "id": "q7",
          "answer": "weak",
          "hint": null,
          "text": "Copying AI’s neat notes by hand",
          "why": "Your hand is busy, but your memory isn’t asked for anything.",
          "translations": {
            "fr": {
              "text": "Recopier à la main les belles notes de l’IA",
              "why": "Ta main travaille, mais ta mémoire n’est pas sollicitée."
            },
            "vi": {
              "text": "Chép tay ghi chú đẹp của AI",
              "why": "Tay bận nhưng trí nhớ chẳng phải làm gì."
            }
          }
        },
        {
          "id": "q8",
          "answer": "strong",
          "hint": null,
          "text": "Three sessions of 20 minutes on different days",
          "why": "The same hour works better when it is spread out.",
          "translations": {
            "fr": {
              "text": "Trois séances de 20 minutes sur des jours différents",
              "why": "La même heure est plus efficace quand on l’étale."
            },
            "vi": {
              "text": "Ba buổi 20 phút vào các ngày khác nhau",
              "why": "Cùng một giờ nhưng chia ra thì hiệu quả hơn."
            }
          }
        }
      ]
    }
  },
  {
    "slug": "investigate-a-deepfake",
    "level": "high_school",
    "unit": 3,
    "number": 4,
    "mode": "story",
    "minutes": 12,
    "worked_example": null,
    "title": "Investigate a deepfake",
    "summary": "A shocking video spreads at school. Work out what you can really claim about it.",
    "goal": "Check a shocking video and say only what the evidence supports.",
    "task": "A clip spreads in the class chat. In each of the 4 scenes, choose the move a careful investigator would make.",
    "hook": "“We’re cancelling all school holidays,” says the minister in a 12-second clip. 40,000 shares. You have 10 minutes before the class chat explodes.",
    "big_idea": "Hunting for strange blinking or blurry ears is a weak test: fakes improve, and real videos have glitches. Strong evidence comes from outside the clip. Who posted it first? Is there a longer original? What do independent, reliable outlets report? Say how sure you are, and don’t share while you don’t know. A true clip cut from its context can mislead too.",
    "mission": "Pick one viral claim this week. Write three lines: where it first appeared, what two independent sources say, and how sure you are.",
    "translations": {
      "fr": {
        "title": "Enquête sur un deepfake",
        "summary": "Une vidéo choc circule au lycée. Détermine ce que tu peux vraiment affirmer.",
        "goal": "Vérifier une vidéo choquante et n’affirmer que ce que les preuves montrent.",
        "task": "Une vidéo circule dans le chat de la classe. Dans chacune des 4 scènes, fais le choix d’un enquêteur prudent.",
        "hook": "« Nous supprimons toutes les vacances scolaires », dit la ministre dans un clip de 12 secondes. 40 000 partages. Tu as 10 minutes avant que le groupe de classe s’enflamme.",
        "big_idea": "Chercher un clignement bizarre ou une oreille floue est un test faible : les faux s’améliorent et les vraies vidéos ont des défauts. Les preuves solides sont hors du clip. Qui l’a publié en premier ? Existe-t-il un original plus long ? Que disent des médias fiables et indépendants ? Précise ton degré de certitude et ne partage pas sans savoir. Un vrai extrait sorti de son contexte trompe aussi.",
        "mission": "Choisis une affirmation virale de la semaine. Écris trois lignes : sa première apparition, ce qu’en disent deux sources indépendantes, ton degré de certitude."
      },
      "vi": {
        "title": "Điều tra deepfake",
        "summary": "Một video gây sốc lan khắp trường. Xác định xem em thật sự có thể khẳng định điều gì.",
        "goal": "Kiểm tra một video gây sốc và chỉ nói điều có bằng chứng.",
        "task": "Một video lan trong nhóm lớp. Ở mỗi cảnh trong 4 cảnh, chọn cách làm của một người điều tra cẩn thận.",
        "hook": "“Chúng tôi sẽ bỏ mọi kỳ nghỉ của học sinh,” bộ trưởng nói trong clip 12 giây. 40.000 lượt chia sẻ. Em có 10 phút trước khi nhóm chat lớp bùng nổ.",
        "big_idea": "Soi mắt chớp lạ hay tai bị nhòe là cách yếu: đồ giả ngày càng tốt, còn video thật cũng có lỗi. Bằng chứng mạnh nằm ngoài clip. Ai đăng đầu tiên? Có bản gốc dài hơn không? Các báo độc lập, đáng tin nói gì? Hãy nói rõ em chắc đến đâu và đừng chia sẻ khi chưa biết. Clip thật bị cắt khỏi ngữ cảnh cũng gây hiểu lầm.",
        "mission": "Chọn một tin lan truyền tuần này. Viết ba dòng: nó xuất hiện đầu tiên ở đâu, hai nguồn độc lập nói gì và em chắc đến mức nào."
      }
    },
    "activity": {
      "mode": "story",
      "scenes": [
        {
          "id": "first-move",
          "text": "The clip lands in the class chat. Everyone is furious. What is your first move?",
          "translations": {
            "fr": {
              "text": "Le clip arrive dans le groupe de classe. Tout le monde est furieux. Que fais-tu d’abord ?"
            },
            "vi": {
              "text": "Clip xuất hiện trong nhóm lớp. Ai cũng tức giận. Em làm gì trước?"
            }
          },
          "choices": [
            {
              "id": "a",
              "good": false,
              "text": "Write “Obviously fake”",
              "result": "Maybe, but you have no evidence yet. Choose again.",
              "translations": {
                "fr": {
                  "text": "Écrire « Évidemment faux »",
                  "result": "Peut-être, mais tu n’as aucune preuve. Choisis encore."
                },
                "vi": {
                  "text": "Viết “Giả rành rành”",
                  "result": "Có thể, nhưng em chưa có bằng chứng. Chọn lại nhé."
                }
              }
            },
            {
              "id": "b",
              "good": false,
              "text": "Share it with “Is this true??”",
              "result": "A question mark still spreads it. Choose again.",
              "translations": {
                "fr": {
                  "text": "Partager avec « C’est vrai ?? »",
                  "result": "Un point d’interrogation le diffuse quand même. Choisis encore."
                },
                "vi": {
                  "text": "Chia sẻ kèm “Thật không??”",
                  "result": "Kèm dấu hỏi thì nó vẫn lan đi. Chọn lại nhé."
                }
              }
            },
            {
              "id": "c",
              "good": true,
              "text": "Stop, don’t share, and note who posted it",
              "result": "Strong emotion is a reason to slow down. The account is called “NewsNow_7731”.",
              "translations": {
                "fr": {
                  "text": "S’arrêter, ne pas partager, noter qui l’a publié",
                  "result": "Une émotion forte invite à ralentir. Le compte s’appelle « NewsNow_7731 »."
                },
                "vi": {
                  "text": "Dừng lại, không chia sẻ, ghi lại ai đăng",
                  "result": "Cảm xúc mạnh là lý do để chậm lại. Tài khoản tên là “NewsNow_7731”."
                }
              }
            }
          ]
        },
        {
          "id": "which-check",
          "text": "You have time for one good check. Which gives the strongest evidence?",
          "translations": {
            "fr": {
              "text": "Tu as le temps d’une bonne vérification. Laquelle donne la preuve la plus solide ?"
            },
            "vi": {
              "text": "Em chỉ kịp kiểm tra một thứ. Cách nào cho bằng chứng mạnh nhất?"
            }
          },
          "choices": [
            {
              "id": "a",
              "good": true,
              "text": "Look for the full speech on the ministry’s site",
              "result": "You find it: 14 minutes long. In it she says nothing about cancelling holidays.",
              "translations": {
                "fr": {
                  "text": "Chercher le discours complet sur le site du ministère",
                  "result": "Tu le trouves : 14 minutes. Elle n’y parle pas de supprimer les vacances."
                },
                "vi": {
                  "text": "Tìm bài phát biểu đầy đủ trên trang của bộ",
                  "result": "Em tìm được: dài 14 phút. Bà không hề nói gì về việc bỏ kỳ nghỉ."
                }
              }
            },
            {
              "id": "b",
              "good": false,
              "text": "Read the comments",
              "result": "300 people are guessing, just like you. Choose again.",
              "translations": {
                "fr": {
                  "text": "Lire les commentaires",
                  "result": "300 personnes devinent, comme toi. Choisis encore."
                },
                "vi": {
                  "text": "Đọc bình luận",
                  "result": "300 người cũng đang đoán như em. Chọn lại nhé."
                }
              }
            },
            {
              "id": "c",
              "good": false,
              "text": "Zoom in and count how often she blinks",
              "result": "The clip is blurry and real people blink oddly too. Choose again.",
              "translations": {
                "fr": {
                  "text": "Zoomer et compter ses clignements",
                  "result": "Le clip est flou, et les vraies personnes clignent aussi bizarrement. Choisis encore."
                },
                "vi": {
                  "text": "Phóng to và đếm số lần chớp mắt",
                  "result": "Clip mờ, mà người thật cũng có lúc chớp mắt lạ. Chọn lại nhé."
                }
              }
            }
          ]
        },
        {
          "id": "detector",
          "text": "A friend runs the clip through a free detector: “62% AI-generated”. What does that tell you?",
          "translations": {
            "fr": {
              "text": "Une amie passe le clip dans un détecteur gratuit : « 62 % généré par IA ». Qu’en conclure ?"
            },
            "vi": {
              "text": "Bạn em thử clip bằng công cụ miễn phí: “62% do AI tạo”. Điều đó cho biết gì?"
            }
          },
          "choices": [
            {
              "id": "a",
              "good": false,
              "text": "Proof that it is fake",
              "result": "Real videos get flagged too. Choose again.",
              "translations": {
                "fr": {
                  "text": "La preuve que c’est faux",
                  "result": "De vraies vidéos sont aussi signalées. Choisis encore."
                },
                "vi": {
                  "text": "Bằng chứng nó là giả",
                  "result": "Video thật cũng bị gắn cờ. Chọn lại nhé."
                }
              }
            },
            {
              "id": "b",
              "good": true,
              "text": "A weak hint: detectors make mistakes both ways",
              "result": "Right. It adds a little to the full speech, which is much stronger evidence.",
              "translations": {
                "fr": {
                  "text": "Un indice faible : les détecteurs se trompent dans les deux sens",
                  "result": "Exact. Cela ajoute un peu au discours complet, preuve bien plus solide."
                },
                "vi": {
                  "text": "Gợi ý yếu: công cụ có thể sai cả hai chiều",
                  "result": "Đúng. Nó bổ sung chút ít cho bài phát biểu đầy đủ, vốn là bằng chứng mạnh hơn nhiều."
                }
              }
            },
            {
              "id": "c",
              "good": false,
              "text": "Proof that 38% of it is real",
              "result": "The score is the tool’s guess, not a share of the video. Choose again.",
              "translations": {
                "fr": {
                  "text": "La preuve que 38 % est vrai",
                  "result": "Ce score est une estimation de l’outil, pas une part de la vidéo. Choisis encore."
                },
                "vi": {
                  "text": "Bằng chứng 38% là thật",
                  "result": "Điểm số là phỏng đoán của công cụ, không phải tỉ lệ của video. Chọn lại nhé."
                }
              }
            }
          ]
        },
        {
          "id": "what-to-say",
          "text": "Two reliable newspapers now report that the clip is false. What do you write to the class?",
          "translations": {
            "fr": {
              "text": "Deux journaux fiables annoncent que le clip est faux. Qu’écris-tu à la classe ?"
            },
            "vi": {
              "text": "Hai tờ báo đáng tin đã đưa tin clip là giả. Em viết gì cho lớp?"
            }
          },
          "choices": [
            {
              "id": "a",
              "good": false,
              "text": "“You are all so stupid”",
              "result": "People dig in when they are mocked. Choose again.",
              "translations": {
                "fr": {
                  "text": "« Vous êtes tous nuls »",
                  "result": "Les gens s’entêtent quand on se moque. Choisis encore."
                },
                "vi": {
                  "text": "“Các cậu ngốc hết cả lũ”",
                  "result": "Bị chế giễu thì người ta càng cố cãi. Chọn lại nhé."
                }
              }
            },
            {
              "id": "b",
              "good": false,
              "text": "“Never believe any video”",
              "result": "Doubting everything helps liars deny real evidence. Choose again.",
              "translations": {
                "fr": {
                  "text": "« Ne croyez plus aucune vidéo »",
                  "result": "Douter de tout aide les menteurs à nier les vraies preuves. Choisis encore."
                },
                "vi": {
                  "text": "“Đừng bao giờ tin video nào”",
                  "result": "Nghi ngờ tất cả lại giúp kẻ nói dối chối bỏ bằng chứng thật. Chọn lại nhé."
                }
              }
            },
            {
              "id": "c",
              "good": true,
              "text": "“It’s false. Here is the full speech and two reports.”",
              "result": "Clear, checkable and calm. Others can see for themselves.",
              "translations": {
                "fr": {
                  "text": "« C’est faux. Voici le discours complet et deux articles. »",
                  "result": "Clair, vérifiable et calme. Chacun peut voir par soi-même."
                },
                "vi": {
                  "text": "“Tin giả. Đây là bài phát biểu đầy đủ và hai bài báo.”",
                  "result": "Rõ ràng, kiểm chứng được và bình tĩnh. Ai cũng tự xem được."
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
        "question": "Which evidence about a suspicious video is the strongest?",
        "why": "A full original and independent reports can be checked by anybody. Looks and detector scores change as fakes improve.",
        "translations": {
          "fr": {
            "question": "Quelle preuve est la plus solide face à une vidéo suspecte ?",
            "why": "Un original complet et des articles indépendants sont vérifiables par tous. L’apparence et les scores changent avec les progrès des faux."
          },
          "vi": {
            "question": "Với video đáng ngờ, bằng chứng nào mạnh nhất?",
            "why": "Ai cũng kiểm tra được bản gốc đầy đủ và tin từ nguồn độc lập. Vẻ ngoài và điểm của công cụ sẽ thay đổi khi đồ giả tốt hơn."
          }
        },
        "options": [
          {
            "id": "a",
            "correct": true,
            "text": "The full original and independent reports",
            "translations": {
              "fr": {
                "text": "L’original complet et des sources indépendantes"
              },
              "vi": {
                "text": "Bản gốc đầy đủ và nguồn độc lập"
              }
            }
          },
          {
            "id": "b",
            "correct": false,
            "text": "The number of shares",
            "translations": {
              "fr": {
                "text": "Le nombre de partages"
              },
              "vi": {
                "text": "Số lượt chia sẻ"
              }
            }
          },
          {
            "id": "c",
            "correct": false,
            "text": "Odd blinking",
            "translations": {
              "fr": {
                "text": "Un clignement bizarre"
              },
              "vi": {
                "text": "Chớp mắt lạ"
              }
            }
          }
        ]
      },
      "what_ifs": [
        {
          "id": "real-but-cut",
          "label": "What if the clip is real, but cut from a joke?",
          "question": "Is it fine to share?",
          "why": "Nothing was generated, yet people would believe something false. Context is part of the truth.",
          "translations": {
            "fr": {
              "label": "Et si le clip est vrai, mais extrait d’une blague ?",
              "question": "Peut-on le partager ?",
              "why": "Rien n’est généré, mais on croirait quelque chose de faux. Le contexte fait partie de la vérité."
            },
            "vi": {
              "label": "Nếu clip là thật nhưng bị cắt từ câu nói đùa?",
              "question": "Chia sẻ có được không?",
              "why": "Không có gì do AI tạo, nhưng người xem sẽ tin điều sai. Ngữ cảnh là một phần của sự thật."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "Yes, if it is short",
              "translations": {
                "fr": {
                  "text": "Oui, s’il est court"
                },
                "vi": {
                  "text": "Có, nếu nó ngắn"
                }
              }
            },
            {
              "id": "b",
              "correct": true,
              "text": "No, it still misleads",
              "translations": {
                "fr": {
                  "text": "Non, il trompe quand même"
                },
                "vi": {
                  "text": "Không, vẫn gây hiểu lầm"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "Yes, no AI was used",
              "translations": {
                "fr": {
                  "text": "Oui, il n’y a pas d’IA"
                },
                "vi": {
                  "text": "Có, không dùng AI mà"
                }
              }
            }
          ],
          "state": null
        },
        {
          "id": "classmate",
          "label": "What if the fake shows a classmate, not a minister?",
          "question": "What matters most now?",
          "why": "It can hurt badly and may be illegal. Don’t forward it. Support the person, keep a note of where it is, and tell an adult.",
          "translations": {
            "fr": {
              "label": "Et si le faux montre une camarade, pas une ministre ?",
              "question": "Qu’est-ce qui compte le plus ?",
              "why": "Cela peut blesser gravement et être illégal. Ne transfère pas. Soutiens la personne, note où c’est publié et préviens un adulte."
            },
            "vi": {
              "label": "Nếu video giả là về bạn cùng lớp chứ không phải bộ trưởng?",
              "question": "Giờ điều gì quan trọng nhất?",
              "why": "Nó gây tổn thương nặng và có thể phạm pháp. Đừng chuyển tiếp. Hãy ủng hộ bạn, ghi lại nơi đăng và báo người lớn."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "Showing everyone that it is fake",
              "translations": {
                "fr": {
                  "text": "Montrer à tous que c’est faux"
                },
                "vi": {
                  "text": "Cho mọi người thấy nó là giả"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "Finding out which app made it",
              "translations": {
                "fr": {
                  "text": "Trouver quelle appli l’a créé"
                },
                "vi": {
                  "text": "Tìm xem ứng dụng nào làm"
                }
              }
            },
            {
              "id": "c",
              "correct": true,
              "text": "Protecting that person",
              "translations": {
                "fr": {
                  "text": "Protéger cette personne"
                },
                "vi": {
                  "text": "Bảo vệ bạn đó"
                }
              }
            }
          ],
          "state": null
        }
      ],
      "recall": [
        {
          "id": "outside-clip",
          "question": "Where is the strongest evidence usually found?",
          "why": "Origin, full version and independent reports sit outside the clip.",
          "translations": {
            "fr": {
              "question": "Où trouve-t-on en général la preuve la plus solide ?",
              "why": "L’origine, la version complète et les sources indépendantes sont hors du clip."
            },
            "vi": {
              "question": "Bằng chứng mạnh nhất thường nằm ở đâu?",
              "why": "Nguồn gốc, bản đầy đủ và tin độc lập đều nằm ngoài clip."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": true,
              "text": "Outside the clip",
              "translations": {
                "fr": {
                  "text": "Hors du clip"
                },
                "vi": {
                  "text": "Ngoài clip"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "In the pixels",
              "translations": {
                "fr": {
                  "text": "Dans les pixels"
                },
                "vi": {
                  "text": "Trong từng điểm ảnh"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "In the comments",
              "translations": {
                "fr": {
                  "text": "Dans les commentaires"
                },
                "vi": {
                  "text": "Trong bình luận"
                }
              }
            }
          ]
        },
        {
          "id": "not-sure-yet",
          "question": "You can’t confirm a clip yet. What do you do?",
          "why": "“I don’t know yet” is an honest and useful answer.",
          "translations": {
            "fr": {
              "question": "Tu ne peux pas encore confirmer un clip. Que fais-tu ?",
              "why": "« Je ne sais pas encore » est une réponse honnête et utile."
            },
            "vi": {
              "question": "Em chưa xác nhận được clip. Em làm gì?",
              "why": "“Tớ chưa biết” là câu trả lời thật thà và có ích."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "Share it just in case",
              "translations": {
                "fr": {
                  "text": "Partager au cas où"
                },
                "vi": {
                  "text": "Cứ chia sẻ cho chắc"
                }
              }
            },
            {
              "id": "b",
              "correct": true,
              "text": "Say so, and don’t share it",
              "translations": {
                "fr": {
                  "text": "Le dire et ne pas partager"
                },
                "vi": {
                  "text": "Nói vậy và không chia sẻ"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "Call it fake",
              "translations": {
                "fr": {
                  "text": "Dire que c’est faux"
                },
                "vi": {
                  "text": "Bảo là giả"
                }
              }
            }
          ]
        }
      ]
    },
    "practice": {
      "question": "You are checking whether a claim is true. How strong is this evidence, for or against it?",
      "translations": {
        "fr": {
          "question": "Tu vérifies si une info est vraie. Cette preuve, pour ou contre, est-elle solide ?"
        },
        "vi": {
          "question": "Em đang kiểm tra một tin có thật không. Bằng chứng này (ủng hộ hoặc bác bỏ) mạnh đến đâu?"
        }
      },
      "options": [
        {
          "id": "strong",
          "text": "Strong evidence",
          "means": "Others can check it, or it comes from the original source",
          "translations": {
            "fr": {
              "text": "Preuve solide",
              "means": "D’autres peuvent la vérifier, ou elle vient de la source d’origine"
            },
            "vi": {
              "text": "Bằng chứng mạnh",
              "means": "Người khác kiểm tra được, hoặc đến từ nguồn gốc"
            }
          }
        },
        {
          "id": "weak",
          "text": "Weak evidence",
          "means": "Easy to fake, copied, or nobody can check it",
          "translations": {
            "fr": {
              "text": "Preuve faible",
              "means": "Facile à truquer, copiée ou impossible à vérifier"
            },
            "vi": {
              "text": "Bằng chứng yếu",
              "means": "Dễ làm giả, chép lại, hoặc không ai kiểm tra được"
            }
          }
        }
      ],
      "items": [
        {
          "id": "q1",
          "answer": "strong",
          "hint": "Are the sources independent?",
          "text": "The same event filmed by three people from different places",
          "why": "Independent views that agree are hard to fake together.",
          "translations": {
            "fr": {
              "text": "Le même événement filmé par trois personnes d’endroits différents",
              "why": "Des vues indépendantes qui concordent sont dures à truquer ensemble.",
              "hint": "Les sources sont-elles indépendantes ?"
            },
            "vi": {
              "text": "Cùng một sự kiện do ba người quay từ các góc khác nhau",
              "why": "Nhiều góc quay độc lập khớp nhau thì khó làm giả cùng lúc.",
              "hint": "Các nguồn có độc lập không?"
            }
          }
        },
        {
          "id": "q2",
          "answer": "weak",
          "hint": "Could somebody else check this?",
          "text": "“My cousin’s friend works there and says it’s true”",
          "why": "Nobody can check it, and it came through three people.",
          "translations": {
            "fr": {
              "text": "« L’ami de mon cousin y travaille et dit que c’est vrai »",
              "why": "Invérifiable, et passé par trois personnes.",
              "hint": "Quelqu’un d’autre peut-il vérifier ?"
            },
            "vi": {
              "text": "“Bạn của anh họ tớ làm ở đó bảo là thật”",
              "why": "Không ai kiểm chứng được, lại qua miệng ba người.",
              "hint": "Người khác có kiểm tra được không?"
            }
          }
        },
        {
          "id": "q3",
          "answer": "weak",
          "hint": "How many sources are there really?",
          "text": "Ten websites that all copy one post",
          "why": "Ten copies are still one source.",
          "translations": {
            "fr": {
              "text": "Dix sites qui copient tous le même message",
              "why": "Dix copies, c’est toujours une seule source.",
              "hint": "Combien de sources y a-t-il vraiment ?"
            },
            "vi": {
              "text": "Mười trang web cùng chép một bài đăng",
              "why": "Mười bản sao vẫn chỉ là một nguồn.",
              "hint": "Thật ra có mấy nguồn?"
            }
          }
        },
        {
          "id": "q4",
          "answer": "strong",
          "hint": null,
          "text": "An image search finds the same photo from 2016, in another country",
          "why": "It shows the photo isn’t about today’s event.",
          "translations": {
            "fr": {
              "text": "Une recherche d’image retrouve la photo en 2016, dans un autre pays",
              "why": "La photo ne montre donc pas l’événement du jour."
            },
            "vi": {
              "text": "Tìm kiếm hình ảnh cho thấy ảnh này có từ 2016, ở nước khác",
              "why": "Điều đó cho thấy ảnh không phải về sự kiện hôm nay."
            }
          }
        },
        {
          "id": "q5",
          "answer": "weak",
          "hint": null,
          "text": "The voice sounds exactly like her",
          "why": "Voices can be cloned from short recordings.",
          "translations": {
            "fr": {
              "text": "La voix est exactement la sienne",
              "why": "On peut cloner une voix à partir de courts enregistrements."
            },
            "vi": {
              "text": "Giọng nghe y hệt bà ấy",
              "why": "Giọng nói có thể bị sao chép từ đoạn thu âm ngắn."
            }
          }
        },
        {
          "id": "q6",
          "answer": "strong",
          "hint": null,
          "text": "The organiser publishes the full recording",
          "why": "You can compare the clip with what was really said.",
          "translations": {
            "fr": {
              "text": "L’organisateur publie l’enregistrement complet",
              "why": "Tu peux comparer le clip avec les vrais propos."
            },
            "vi": {
              "text": "Ban tổ chức công bố bản ghi đầy đủ",
              "why": "Em có thể so clip với lời nói thật."
            }
          }
        },
        {
          "id": "q7",
          "answer": "weak",
          "hint": null,
          "text": "It has a news channel’s logo in the corner",
          "why": "A logo takes seconds to copy. Look on the channel itself.",
          "translations": {
            "fr": {
              "text": "Il y a le logo d’une chaîne d’info dans le coin",
              "why": "Un logo se copie en quelques secondes. Regarde sur la chaîne elle-même."
            },
            "vi": {
              "text": "Góc hình có logo kênh tin tức",
              "why": "Logo chép trong vài giây. Hãy xem chính kênh đó."
            }
          }
        },
        {
          "id": "q8",
          "answer": "weak",
          "hint": null,
          "text": "It has two million views",
          "why": "Popular means it spread, not that it is true.",
          "translations": {
            "fr": {
              "text": "Il a deux millions de vues",
              "why": "Populaire veut dire diffusé, pas vrai."
            },
            "vi": {
              "text": "Nó có hai triệu lượt xem",
              "why": "Phổ biến nghĩa là lan rộng, không phải đúng."
            }
          }
        }
      ]
    }
  },
  {
    "slug": "the-data-puzzle",
    "level": "high_school",
    "unit": 4,
    "number": 5,
    "mode": "sort",
    "minutes": 12,
    "worked_example": null,
    "title": "The data puzzle",
    "summary": "Harmless facts add up. See what each one lets somebody work out about you.",
    "goal": "See how small, harmless facts add up to a picture of you.",
    "task": "A stranger sees each of these online. What does it tell them most about you? Sort all 8 cards.",
    "hook": "No name, no address, just step counts, song choices and photos of your lunch. How much could a stranger still work out?",
    "big_idea": "Data you give (a post) is only part of the story. Data you leave behind (times, places, clicks) and data inferred from it (mood, habits, interests) say much more. Joined together, harmless pieces can point to one person. In the EU, the GDPR gives you rights to see, correct and delete your data, and other countries have their own laws. The best protection is to leave fewer pieces.",
    "mission": "Use the “download my data” or privacy page of one service you have. What surprised you? Change one setting.",
    "translations": {
      "fr": {
        "title": "Le puzzle des données",
        "summary": "Des infos anodines s’additionnent. Vois ce que chacune permet de déduire.",
        "goal": "Voir comment de petites infos banales finissent par faire ton portrait.",
        "task": "Un inconnu voit chacun de ces éléments en ligne. Qu’apprend-il surtout sur toi ? Trie les 8 cartes.",
        "hook": "Ni nom ni adresse, juste tes pas, tes chansons et des photos de tes repas. Que peut encore déduire un inconnu ?",
        "big_idea": "Les données que tu donnes (un message) ne sont qu’une partie. Celles que tu laisses (heures, lieux, clics) et celles qu’on en déduit (humeur, habitudes, goûts) en disent bien plus. Réunies, des pièces anodines peuvent désigner une personne. Dans l’UE, le RGPD te donne le droit de voir, corriger et effacer tes données ; d’autres pays ont leurs lois. La meilleure protection : laisser moins de pièces.",
        "mission": "Ouvre la page de confidentialité ou « télécharger mes données » d’un service que tu utilises. Qu’est-ce qui t’a surpris ? Change un réglage."
      },
      "vi": {
        "title": "Mảnh ghép dữ liệu",
        "summary": "Những điều tưởng vô hại ghép lại với nhau. Xem mỗi mẩu cho phép người khác suy ra điều gì.",
        "goal": "Thấy những thông tin nhỏ vô hại ghép lại thành bức chân dung về em.",
        "task": "Một người lạ thấy những thứ này trên mạng. Họ biết rõ nhất điều gì về em? Xếp cả 8 thẻ.",
        "hook": "Không tên, không địa chỉ, chỉ có số bước chân, bài hát và ảnh bữa trưa. Người lạ còn suy ra được bao nhiêu?",
        "big_idea": "Dữ liệu em đưa ra (bài đăng) chỉ là một phần. Dữ liệu em để lại (giờ giấc, địa điểm, lượt bấm) và dữ liệu suy ra từ đó (tâm trạng, thói quen, sở thích) nói lên nhiều hơn. Ghép lại, những mảnh vô hại có thể chỉ ra đúng một người. Ở EU, GDPR cho em quyền xem, sửa và xóa dữ liệu; các nước khác có luật riêng. Cách bảo vệ tốt nhất là để lại ít mảnh hơn.",
        "mission": "Mở trang quyền riêng tư hoặc “tải dữ liệu của tôi” của một dịch vụ em dùng. Điều gì làm em bất ngờ? Đổi một cài đặt."
      }
    },
    "activity": {
      "mode": "sort",
      "bins": [
        {
          "id": "where",
          "label": "Where you are or live",
          "means": "A place, a route or a timetable",
          "translations": {
            "fr": {
              "label": "Où tu es ou habites",
              "means": "Un lieu, un trajet ou un horaire"
            },
            "vi": {
              "label": "Em ở đâu",
              "means": "Địa điểm, đường đi hoặc giờ giấc"
            }
          }
        },
        {
          "id": "who",
          "label": "Who you are",
          "means": "A name, an age, a face or a group",
          "translations": {
            "fr": {
              "label": "Qui tu es",
              "means": "Un nom, un âge, un visage ou un groupe"
            },
            "vi": {
              "label": "Em là ai",
              "means": "Tên, tuổi, khuôn mặt hoặc nhóm"
            }
          }
        },
        {
          "id": "feel",
          "label": "How you feel or behave",
          "means": "Your mood or your habits",
          "translations": {
            "fr": {
              "label": "Ton humeur, tes habitudes",
              "means": "Ton humeur ou tes habitudes"
            },
            "vi": {
              "label": "Tâm trạng, thói quen của em",
              "means": "Tâm trạng hoặc thói quen"
            }
          }
        }
      ],
      "cards": [
        {
          "id": "sad-songs",
          "emoji": "🎵",
          "bin": "feel",
          "label": "A week of only breakup songs",
          "why": "An app may guess your mood and use it to choose what to show.",
          "translations": {
            "fr": {
              "label": "Une semaine de chansons de rupture",
              "why": "Une appli peut deviner ton humeur et choisir quoi te montrer."
            },
            "vi": {
              "label": "Cả tuần chỉ nghe nhạc chia tay",
              "why": "Ứng dụng có thể đoán tâm trạng và chọn nội dung cho em."
            }
          }
        },
        {
          "id": "window-photo",
          "emoji": "🪟",
          "bin": "where",
          "label": "The view from your bedroom window",
          "why": "Shops, signs and rooftops can be matched with street maps.",
          "translations": {
            "fr": {
              "label": "La vue de la fenêtre de ta chambre",
              "why": "Magasins, panneaux et toits se comparent à des cartes."
            },
            "vi": {
              "label": "Cảnh nhìn từ cửa sổ phòng em",
              "why": "Cửa hàng, biển hiệu, mái nhà có thể đối chiếu với bản đồ."
            }
          }
        },
        {
          "id": "birthday-post",
          "emoji": "🎂",
          "bin": "who",
          "label": "“16 today!” posted on your page",
          "why": "A full birth date is often used to identify people.",
          "translations": {
            "fr": {
              "label": "« 16 ans aujourd’hui ! » sur ta page",
              "why": "Une date de naissance complète sert souvent à identifier."
            },
            "vi": {
              "label": "“Hôm nay 16 tuổi!” trên trang của em",
              "why": "Ngày sinh đầy đủ hay được dùng để nhận dạng."
            }
          }
        },
        {
          "id": "running-map",
          "emoji": "🏃",
          "bin": "where",
          "label": "A public map of your morning runs",
          "why": "Routes that start and end at one door show your home.",
          "translations": {
            "fr": {
              "label": "Une carte publique de tes footings",
              "why": "Des trajets partant de la même porte montrent ton domicile."
            },
            "vi": {
              "label": "Bản đồ chạy bộ buổi sáng công khai",
              "why": "Đường chạy bắt đầu và kết thúc ở một cửa nhà sẽ lộ nơi em ở."
            }
          }
        },
        {
          "id": "bus-times",
          "emoji": "🚌",
          "bin": "where",
          "label": "The bus you take, every weekday at 7:40",
          "why": "It tells people where to find you, and when.",
          "translations": {
            "fr": {
              "label": "Le bus que tu prends chaque matin à 7 h 40",
              "why": "Il dit où te trouver, et quand."
            },
            "vi": {
              "label": "Chuyến xe buýt em đi lúc 7:40 mỗi ngày",
              "why": "Nó cho biết tìm em ở đâu và khi nào."
            }
          }
        },
        {
          "id": "night-scroll",
          "emoji": "🌙",
          "bin": "feel",
          "label": "Scrolling at 3 a.m. four nights in a row",
          "why": "Times alone can suggest poor sleep or stress.",
          "translations": {
            "fr": {
              "label": "Défiler à 3 h du matin quatre nuits de suite",
              "why": "Les heures seules suggèrent un manque de sommeil ou du stress."
            },
            "vi": {
              "label": "Lướt mạng lúc 3 giờ sáng bốn đêm liền",
              "why": "Chỉ giờ giấc cũng gợi ý việc thiếu ngủ hay căng thẳng."
            }
          }
        },
        {
          "id": "team-photo",
          "emoji": "🎓",
          "bin": "who",
          "label": "A team photo with each player’s name under their face",
          "why": "It links your face to your name.",
          "translations": {
            "fr": {
              "label": "Une photo d’équipe avec le nom de chacun sous son visage",
              "why": "Elle relie ton visage à ton nom."
            },
            "vi": {
              "label": "Ảnh đội có ghi tên dưới từng khuôn mặt",
              "why": "Nó nối khuôn mặt em với tên em."
            }
          }
        },
        {
          "id": "same-nickname",
          "emoji": "🏷️",
          "bin": "who",
          "label": "The same rare nickname on five sites",
          "why": "One link joins all five accounts into one person.",
          "translations": {
            "fr": {
              "label": "Le même pseudo rare sur cinq sites",
              "why": "Il relie les cinq comptes à une seule personne."
            },
            "vi": {
              "label": "Cùng một biệt danh hiếm trên năm trang",
              "why": "Nó nối cả năm tài khoản thành một người."
            }
          }
        }
      ]
    },
    "learning": {
      "prediction": {
        "id": "guess",
        "question": "A dataset has no names, only birth date, sex and home area. Is everyone in it anonymous?",
        "why": "Few people share all three, so a second list with names can match them. Removing names isn’t the same as being anonymous.",
        "translations": {
          "fr": {
            "question": "Un fichier sans noms contient date de naissance, sexe et quartier. Tout le monde y est-il anonyme ?",
            "why": "Peu de gens partagent les trois : une autre liste avec des noms permet de les retrouver. Enlever le nom ne rend pas anonyme."
          },
          "vi": {
            "question": "Bộ dữ liệu không có tên, chỉ có ngày sinh, giới tính và khu vực sống. Mọi người có ẩn danh không?",
            "why": "Ít người trùng cả ba điều nên chỉ cần danh sách khác có tên là ghép được. Bỏ tên không có nghĩa là ẩn danh."
          }
        },
        "options": [
          {
            "id": "a",
            "correct": false,
            "text": "Yes, if the file is big",
            "translations": {
              "fr": {
                "text": "Oui, si le fichier est gros"
              },
              "vi": {
                "text": "Có, nếu tệp đủ lớn"
              }
            }
          },
          {
            "id": "b",
            "correct": false,
            "text": "Yes, there are no names",
            "translations": {
              "fr": {
                "text": "Oui, il n’y a pas de noms"
              },
              "vi": {
                "text": "Có, vì không có tên"
              }
            }
          },
          {
            "id": "c",
            "correct": true,
            "text": "No, many could be identified",
            "translations": {
              "fr": {
                "text": "Non, beaucoup sont identifiables"
              },
              "vi": {
                "text": "Không, nhiều người có thể bị nhận ra"
              }
            }
          }
        ]
      },
      "what_ifs": [
        {
          "id": "one-piece",
          "label": "What if you take away one piece, such as location?",
          "question": "Does it make a difference?",
          "why": "Each missing piece makes the puzzle harder to solve. You don’t have to disappear to be safer.",
          "translations": {
            "fr": {
              "label": "Et si tu retires une pièce, comme la position ?",
              "question": "Est-ce utile ?",
              "why": "Chaque pièce manquante complique le puzzle. Pas besoin de disparaître pour être plus en sécurité."
            },
            "vi": {
              "label": "Nếu bỏ bớt một mảnh, ví dụ vị trí, thì sao?",
              "question": "Có khác gì không?",
              "why": "Mỗi mảnh thiếu khiến ghép hình khó hơn. Không cần biến mất mới an toàn hơn."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": true,
              "text": "Yes, the picture is less clear",
              "translations": {
                "fr": {
                  "text": "Oui, l’image est moins nette"
                },
                "vi": {
                  "text": "Có, bức tranh mờ đi"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "Only for famous people",
              "translations": {
                "fr": {
                  "text": "Seulement pour les célébrités"
                },
                "vi": {
                  "text": "Chỉ với người nổi tiếng"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "No, it is all or nothing",
              "translations": {
                "fr": {
                  "text": "Non, c’est tout ou rien"
                },
                "vi": {
                  "text": "Không, phải bỏ hết mới được"
                }
              }
            }
          ],
          "state": null
        },
        {
          "id": "friend-posts",
          "label": "What if you post nothing, but friends tag you?",
          "question": "Are you outside the puzzle?",
          "why": "Privacy is shared. Ask before you tag others, and ask them to do the same for you.",
          "translations": {
            "fr": {
              "label": "Et si tu ne publies rien, mais que des amis t’identifient ?",
              "question": "Es-tu hors du puzzle ?",
              "why": "La vie privée est collective. Demande avant d’identifier, et demande qu’on fasse pareil."
            },
            "vi": {
              "label": "Nếu em không đăng gì nhưng bạn bè gắn thẻ em?",
              "question": "Em có nằm ngoài trò ghép không?",
              "why": "Quyền riêng tư là chuyện chung. Hỏi trước khi gắn thẻ và nhờ bạn cũng làm vậy."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "Yes, after a month",
              "translations": {
                "fr": {
                  "text": "Oui, après un mois"
                },
                "vi": {
                  "text": "Có, sau một tháng"
                }
              }
            },
            {
              "id": "b",
              "correct": true,
              "text": "No, others add pieces too",
              "translations": {
                "fr": {
                  "text": "Non, d’autres ajoutent des pièces"
                },
                "vi": {
                  "text": "Không, người khác cũng thêm mảnh"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "Yes, completely",
              "translations": {
                "fr": {
                  "text": "Oui, totalement"
                },
                "vi": {
                  "text": "Có, hoàn toàn"
                }
              }
            }
          ],
          "state": null
        }
      ],
      "recall": [
        {
          "id": "inferred",
          "question": "What is inferred data?",
          "why": "Nobody typed it. A system worked it out from your behaviour, and it can be wrong.",
          "translations": {
            "fr": {
              "question": "Qu’est-ce qu’une donnée déduite ?",
              "why": "Personne ne l’a saisie. Un système l’a calculée d’après ton comportement, et il peut se tromper."
            },
            "vi": {
              "question": "Dữ liệu suy luận là gì?",
              "why": "Không ai gõ vào. Hệ thống suy ra từ hành vi của em, và có thể sai."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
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
              "id": "b",
              "correct": false,
              "text": "A form you filled in",
              "translations": {
                "fr": {
                  "text": "Un formulaire rempli"
                },
                "vi": {
                  "text": "Mẫu đơn em đã điền"
                }
              }
            },
            {
              "id": "c",
              "correct": true,
              "text": "A guess made from your other data",
              "translations": {
                "fr": {
                  "text": "Une supposition tirée d’autres données"
                },
                "vi": {
                  "text": "Phỏng đoán từ dữ liệu khác của em"
                }
              }
            }
          ]
        },
        {
          "id": "no-name",
          "question": "Why isn’t removing the name enough?",
          "why": "A rare combination of details works like a name.",
          "translations": {
            "fr": {
              "question": "Pourquoi retirer le nom ne suffit-il pas ?",
              "why": "Une combinaison rare de détails fonctionne comme un nom."
            },
            "vi": {
              "question": "Vì sao bỏ tên là chưa đủ?",
              "why": "Tổ hợp chi tiết hiếm có tác dụng như một cái tên."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": true,
              "text": "Other details can single you out",
              "translations": {
                "fr": {
                  "text": "D’autres détails te désignent"
                },
                "vi": {
                  "text": "Chi tiết khác vẫn chỉ ra em"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "It is always enough",
              "translations": {
                "fr": {
                  "text": "Ça suffit toujours"
                },
                "vi": {
                  "text": "Như vậy luôn là đủ"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "Names come back by themselves",
              "translations": {
                "fr": {
                  "text": "Les noms reviennent seuls"
                },
                "vi": {
                  "text": "Tên tự quay lại"
                }
              }
            }
          ]
        }
      ]
    },
    "practice": {
      "question": "After this, does the internet know more or less about you and others?",
      "translations": {
        "fr": {
          "question": "Après ça, Internet en sait-il plus ou moins sur toi et les autres ?"
        },
        "vi": {
          "question": "Sau việc này, trên mạng có nhiều hay ít thông tin về em và người khác hơn?"
        }
      },
      "options": [
        {
          "id": "fewer",
          "text": "Leaves fewer pieces",
          "means": "Less is collected, or it says less",
          "translations": {
            "fr": {
              "text": "Laisse moins de pièces",
              "means": "Moins de données, ou des données moins parlantes"
            },
            "vi": {
              "text": "Để lại ít mảnh hơn",
              "means": "Ít bị thu thập hơn, hoặc tiết lộ ít hơn"
            }
          }
        },
        {
          "id": "more",
          "text": "Leaves more pieces",
          "means": "More is shared, or things get linked",
          "translations": {
            "fr": {
              "text": "Laisse plus de pièces",
              "means": "Plus de partage, ou des infos reliées entre elles"
            },
            "vi": {
              "text": "Để lại nhiều mảnh hơn",
              "means": "Chia sẻ nhiều hơn, hoặc thông tin bị nối với nhau"
            }
          }
        }
      ],
      "items": [
        {
          "id": "q1",
          "answer": "fewer",
          "hint": "Does the app learn more or less?",
          "text": "Setting location to “only while using the app”",
          "why": "The app no longer follows you all day.",
          "translations": {
            "fr": {
              "text": "Régler la position sur « seulement pendant l’utilisation »",
              "why": "L’appli ne te suit plus toute la journée.",
              "hint": "L’appli en apprend-elle plus ou moins ?"
            },
            "vi": {
              "text": "Đặt vị trí “chỉ khi dùng ứng dụng”",
              "why": "Ứng dụng không còn theo em cả ngày.",
              "hint": "Ứng dụng biết nhiều hơn hay ít hơn?"
            }
          }
        },
        {
          "id": "q2",
          "answer": "more",
          "hint": "Does it connect things together?",
          "text": "Logging in everywhere with one social account",
          "why": "Handy, but it can link your activity across services.",
          "translations": {
            "fr": {
              "text": "Se connecter partout avec le même compte social",
              "why": "Pratique, mais cela peut relier tes activités.",
              "hint": "Cela relie-t-il des choses ?"
            },
            "vi": {
              "text": "Đăng nhập mọi nơi bằng một tài khoản mạng xã hội",
              "why": "Tiện nhưng có thể nối hoạt động của em giữa các dịch vụ.",
              "hint": "Nó có nối mọi thứ lại không?"
            }
          }
        },
        {
          "id": "q3",
          "answer": "fewer",
          "hint": "What does the timing reveal?",
          "text": "Posting holiday photos after you are home",
          "why": "Nobody learns in real time that the house is empty.",
          "translations": {
            "fr": {
              "text": "Publier les photos de vacances au retour",
              "why": "Personne ne sait en direct que la maison est vide.",
              "hint": "Que révèle le moment ?"
            },
            "vi": {
              "text": "Đăng ảnh du lịch sau khi đã về nhà",
              "why": "Không ai biết ngay lúc đó nhà em vắng người.",
              "hint": "Thời điểm đăng tiết lộ điều gì?"
            }
          }
        },
        {
          "id": "q4",
          "answer": "more",
          "hint": null,
          "text": "Taking a “Which city are you?” quiz that asks for your birth date",
          "why": "The fun is the bait; the birth date is the catch.",
          "translations": {
            "fr": {
              "text": "Faire un test « Quelle ville es-tu ? » qui demande ta date de naissance",
              "why": "Le jeu est l’appât, ta date de naissance la prise."
            },
            "vi": {
              "text": "Làm trắc nghiệm “Bạn là thành phố nào?” có hỏi ngày sinh",
              "why": "Trò vui là mồi, ngày sinh mới là thứ họ cần."
            }
          }
        },
        {
          "id": "q5",
          "answer": "fewer",
          "hint": null,
          "text": "Deleting an app and the account behind it",
          "why": "Removing only the icon leaves the account and its data.",
          "translations": {
            "fr": {
              "text": "Supprimer une appli et son compte",
              "why": "Enlever l’icône seule laisse le compte et ses données."
            },
            "vi": {
              "text": "Xóa ứng dụng và cả tài khoản",
              "why": "Chỉ xóa biểu tượng thì tài khoản và dữ liệu vẫn còn."
            }
          }
        },
        {
          "id": "q6",
          "answer": "more",
          "hint": null,
          "text": "Telling a chatbot about a friend’s illness, with the friend’s name",
          "why": "Health data is very sensitive, and it isn’t yours to give.",
          "translations": {
            "fr": {
              "text": "Parler à un chatbot de la maladie d’un ami en le nommant",
              "why": "Les données de santé sont très sensibles, et ce ne sont pas les tiennes."
            },
            "vi": {
              "text": "Kể cho chatbot về bệnh của bạn, nêu cả tên",
              "why": "Dữ liệu sức khỏe rất nhạy cảm và không phải của em để chia sẻ."
            }
          }
        },
        {
          "id": "q7",
          "answer": "fewer",
          "hint": null,
          "text": "Saying no to contacts access in a photo editor",
          "why": "Editing photos doesn’t need your address book.",
          "translations": {
            "fr": {
              "text": "Refuser l’accès aux contacts à un éditeur de photos",
              "why": "Retoucher des photos n’exige pas ton carnet d’adresses."
            },
            "vi": {
              "text": "Không cho ứng dụng chỉnh ảnh truy cập danh bạ",
              "why": "Chỉnh ảnh không cần danh bạ của em."
            }
          }
        },
        {
          "id": "q8",
          "answer": "more",
          "hint": null,
          "text": "Leaving a fitness profile public by default",
          "why": "Default settings often share more than you expect.",
          "translations": {
            "fr": {
              "text": "Laisser un profil sportif public par défaut",
              "why": "Les réglages par défaut partagent souvent plus que prévu."
            },
            "vi": {
              "text": "Để hồ sơ thể thao công khai theo mặc định",
              "why": "Cài đặt mặc định thường chia sẻ nhiều hơn em nghĩ."
            }
          }
        }
      ]
    }
  },
  {
    "slug": "should-ai-decide",
    "level": "high_school",
    "unit": 5,
    "number": 6,
    "mode": "sort",
    "minutes": 12,
    "worked_example": null,
    "title": "Should AI decide?",
    "summary": "Jobs, schools, medicine: decide where AI may act and where a person must.",
    "goal": "Judge where AI may act alone and where a person must decide.",
    "task": "Read each task. How much should be left to AI? Think about who is hurt if it’s wrong. Sort all 8 cards.",
    "hook": "An algorithm rejects your university application in 0.3 seconds. No one can tell you why. Is that efficient or unacceptable?",
    "big_idea": "“Can AI do it?” and “Should AI decide it?” are different questions. AI already screens job applications in some places, but being possible doesn’t make it right. Ask: how serious is an error? Can it be undone? Can the person get a reason and appeal to a human? The more a decision shapes somebody’s life, the more human judgement and accountability it needs.",
    "mission": "Hold a 10-minute debate at home or in class: “AI should mark exams.” Halfway through, swap sides. Which argument changed your mind?",
    "translations": {
      "fr": {
        "title": "L’IA doit-elle décider ?",
        "summary": "Emploi, école, médecine : décide où l’IA peut agir et où il faut une personne.",
        "goal": "Juger où l’IA peut agir seule et où une personne doit décider.",
        "task": "Lis chaque tâche. Que peut-on laisser à l’IA ? Pense à qui souffre en cas d’erreur. Trie les 8 cartes.",
        "hook": "Un algorithme rejette ta candidature en 0,3 seconde. Personne ne peut t’expliquer pourquoi. Efficace ou inacceptable ?",
        "big_idea": "« L’IA peut-elle le faire ? » et « Doit-elle décider ? » sont deux questions. L’IA trie déjà des candidatures par endroits, mais possible ne veut pas dire juste. Demande-toi : l’erreur est-elle grave ? Réversible ? Peut-on obtenir une raison et un recours humain ? Plus une décision marque une vie, plus il faut un jugement humain et un responsable.",
        "mission": "Organise un débat de 10 minutes : « L’IA devrait corriger les examens. » À mi-temps, changez de camp. Quel argument t’a fait changer d’avis ?"
      },
      "vi": {
        "title": "Có nên để AI quyết định?",
        "summary": "Việc làm, trường học, y tế: quyết định chỗ nào AI được làm, chỗ nào phải là con người.",
        "goal": "Đánh giá khi nào AI được tự làm, khi nào con người phải quyết định.",
        "task": "Đọc từng việc. Nên giao cho AI đến mức nào? Nghĩ xem ai chịu thiệt nếu sai. Xếp cả 8 thẻ.",
        "hook": "Thuật toán loại hồ sơ đại học của em trong 0,3 giây. Không ai giải thích được vì sao. Hiệu quả hay không thể chấp nhận?",
        "big_idea": "“AI có làm được không?” và “Có nên để AI quyết định không?” là hai câu hỏi khác nhau. Một số nơi đã dùng AI lọc hồ sơ xin việc, nhưng làm được không có nghĩa là đúng. Hãy hỏi: sai thì nghiêm trọng cỡ nào? Sửa lại được không? Người bị ảnh hưởng có được biết lý do và khiếu nại với con người không? Quyết định càng ảnh hưởng cuộc đời ai đó thì càng cần con người xét đoán và chịu trách nhiệm.",
        "mission": "Tổ chức tranh luận 10 phút: “Nên để AI chấm thi.” Giữa chừng đổi phe. Lập luận nào làm em đổi ý?"
      }
    },
    "activity": {
      "mode": "sort",
      "bins": [
        {
          "id": "ai-alone",
          "label": "AI can act alone",
          "means": "A mistake is small and easy to undo",
          "translations": {
            "fr": {
              "label": "L’IA peut agir seule",
              "means": "Une erreur est minime et facile à corriger"
            },
            "vi": {
              "label": "AI tự làm được",
              "means": "Sai cũng nhỏ và dễ sửa"
            }
          }
        },
        {
          "id": "ai-helps",
          "label": "AI helps, a person decides",
          "means": "AI is useful, but a mistake affects somebody’s future or health",
          "translations": {
            "fr": {
              "label": "L’IA aide, une personne décide",
              "means": "L’IA est utile, mais une erreur touche l’avenir ou la santé de quelqu’un"
            },
            "vi": {
              "label": "AI giúp, con người quyết định",
              "means": "AI có ích, nhưng sai sẽ ảnh hưởng tương lai hoặc sức khỏe người khác"
            }
          }
        },
        {
          "id": "human-only",
          "label": "People only",
          "means": "It is about freedom or care",
          "translations": {
            "fr": {
              "label": "Les humains seulement",
              "means": "Il s’agit de liberté ou d’attention aux autres"
            },
            "vi": {
              "label": "Chỉ con người",
              "means": "Liên quan đến tự do hoặc tình người"
            }
          }
        }
      ],
      "cards": [
        {
          "id": "spam",
          "emoji": "📧",
          "bin": "ai-alone",
          "label": "Move junk mail to a spam folder",
          "why": "Errors are small, and you can look in the folder.",
          "translations": {
            "fr": {
              "label": "Ranger les indésirables dans les spams",
              "why": "Les erreurs sont légères, et on peut ouvrir le dossier."
            },
            "vi": {
              "label": "Chuyển thư rác vào mục spam",
              "why": "Lỗi nhỏ và em có thể mở mục đó ra xem."
            }
          }
        },
        {
          "id": "job-list",
          "emoji": "💼",
          "bin": "ai-helps",
          "label": "Sort 2,000 job applications by required skills",
          "why": "Helpful for sorting. People must check for bias and make the choice.",
          "translations": {
            "fr": {
              "label": "Trier 2 000 candidatures selon les compétences",
              "why": "Utile pour trier. Des personnes doivent vérifier les biais et choisir."
            },
            "vi": {
              "label": "Xếp 2.000 hồ sơ xin việc theo kỹ năng",
              "why": "Hữu ích để sắp xếp. Con người phải kiểm tra định kiến và lựa chọn."
            }
          }
        },
        {
          "id": "essay-feedback",
          "emoji": "📝",
          "bin": "ai-helps",
          "label": "Give a first comment on an essay before the teacher marks it",
          "why": "Fast feedback is useful; the mark needs somebody accountable.",
          "translations": {
            "fr": {
              "label": "Commenter une rédaction avant la note du professeur",
              "why": "Un retour rapide est utile ; la note exige un responsable."
            },
            "vi": {
              "label": "Nhận xét sơ bộ bài văn trước khi thầy cô chấm",
              "why": "Nhận xét nhanh có ích, còn điểm số cần người chịu trách nhiệm."
            }
          }
        },
        {
          "id": "photo-album",
          "emoji": "🖼️",
          "bin": "ai-alone",
          "label": "Group your holiday photos by place",
          "why": "A wrong group is easy to fix and hurts nobody.",
          "translations": {
            "fr": {
              "label": "Classer tes photos de vacances par lieu",
              "why": "Un mauvais classement se corrige et ne blesse personne."
            },
            "vi": {
              "label": "Xếp ảnh du lịch theo địa điểm",
              "why": "Xếp nhầm thì dễ sửa và không hại ai."
            }
          }
        },
        {
          "id": "route",
          "emoji": "🗺️",
          "bin": "ai-alone",
          "label": "Suggest a quicker way home",
          "why": "You can ignore it at any moment.",
          "translations": {
            "fr": {
              "label": "Proposer un trajet plus rapide",
              "why": "Tu peux l’ignorer à tout moment."
            },
            "vi": {
              "label": "Gợi ý đường về nhanh hơn",
              "why": "Em có thể bỏ qua bất cứ lúc nào."
            }
          }
        },
        {
          "id": "guilty",
          "emoji": "⚖️",
          "bin": "human-only",
          "label": "Decide if a person goes to prison",
          "why": "Freedom is at stake. People must weigh it, explain it and answer for it.",
          "translations": {
            "fr": {
              "label": "Décider d’envoyer quelqu’un en prison",
              "why": "La liberté est en jeu. Des humains doivent peser, expliquer et répondre."
            },
            "vi": {
              "label": "Quyết định ai đó phải vào tù",
              "why": "Liên quan đến tự do. Con người phải cân nhắc, giải thích và chịu trách nhiệm."
            }
          }
        },
        {
          "id": "x-ray",
          "emoji": "🩻",
          "bin": "ai-helps",
          "label": "Mark suspicious spots on an X-ray",
          "why": "It can catch things people miss, and a doctor knows the patient.",
          "translations": {
            "fr": {
              "label": "Signaler des zones suspectes sur une radio",
              "why": "Elle voit parfois ce qu’on rate, et le médecin connaît le patient."
            },
            "vi": {
              "label": "Đánh dấu điểm nghi ngờ trên phim X-quang",
              "why": "Nó có thể thấy điều người bỏ sót, còn bác sĩ hiểu bệnh nhân."
            }
          }
        },
        {
          "id": "comfort",
          "emoji": "🤝",
          "bin": "human-only",
          "label": "Tell a family very bad news",
          "why": "It takes real care, not only the right words.",
          "translations": {
            "fr": {
              "label": "Annoncer une très mauvaise nouvelle à une famille",
              "why": "Il faut une vraie attention, pas seulement les bons mots."
            },
            "vi": {
              "label": "Báo tin rất buồn cho một gia đình",
              "why": "Việc này cần sự quan tâm thật lòng, không chỉ lời đúng."
            }
          }
        }
      ]
    },
    "learning": {
      "prediction": {
        "id": "guess",
        "question": "What makes it most important that a person decides?",
        "why": "Serious, lasting effects call for somebody who can weigh the case, explain it and be held responsible. How hard the sum is matters less.",
        "translations": {
          "fr": {
            "question": "Qu’est-ce qui rend le plus nécessaire qu’une personne décide ?",
            "why": "Des effets graves et durables exigent quelqu’un qui pèse, explique et réponde de la décision. La difficulté du calcul compte moins."
          },
          "vi": {
            "question": "Điều gì khiến việc con người quyết định là quan trọng nhất?",
            "why": "Hậu quả nghiêm trọng, lâu dài cần người biết cân nhắc, giải thích và chịu trách nhiệm. Phép tính khó hay dễ ít quan trọng hơn."
          }
        },
        "options": [
          {
            "id": "a",
            "correct": false,
            "text": "There is a lot of data",
            "translations": {
              "fr": {
                "text": "Il y a beaucoup de données"
              },
              "vi": {
                "text": "Có nhiều dữ liệu"
              }
            }
          },
          {
            "id": "b",
            "correct": true,
            "text": "An error would seriously change a life",
            "translations": {
              "fr": {
                "text": "Une erreur changerait gravement une vie"
              },
              "vi": {
                "text": "Sai sót làm thay đổi nặng nề một cuộc đời"
              }
            }
          },
          {
            "id": "c",
            "correct": false,
            "text": "The calculation is hard",
            "translations": {
              "fr": {
                "text": "Le calcul est difficile"
              },
              "vi": {
                "text": "Phép tính khó"
              }
            }
          }
        ]
      },
      "what_ifs": [
        {
          "id": "more-accurate",
          "label": "What if the AI is right more often than people?",
          "question": "Is that enough to let it decide alone?",
          "why": "Accuracy is a strong argument, but people also need reasons, appeals and somebody responsible. Thoughtful people disagree on where the line is.",
          "translations": {
            "fr": {
              "label": "Et si l’IA a raison plus souvent que les humains ?",
              "question": "Est-ce suffisant pour la laisser décider seule ?",
              "why": "L’exactitude est un argument fort, mais il faut aussi des raisons, un recours et un responsable. Des gens réfléchis ne placent pas la limite au même endroit."
            },
            "vi": {
              "label": "Nếu AI đúng thường xuyên hơn con người thì sao?",
              "question": "Vậy đã đủ để nó tự quyết chưa?",
              "why": "Chính xác là lập luận mạnh, nhưng con người còn cần lý do, quyền khiếu nại và người chịu trách nhiệm. Người hiểu biết vẫn bất đồng về ranh giới."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "Yes, accuracy is everything",
              "translations": {
                "fr": {
                  "text": "Oui, seule l’exactitude compte"
                },
                "vi": {
                  "text": "Đủ, chính xác là tất cả"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "No, accuracy never matters",
              "translations": {
                "fr": {
                  "text": "Non, l’exactitude ne compte pas"
                },
                "vi": {
                  "text": "Chưa, chính xác không quan trọng"
                }
              }
            },
            {
              "id": "c",
              "correct": true,
              "text": "Not by itself: reasons and appeals matter",
              "translations": {
                "fr": {
                  "text": "Pas à lui seul : raisons et recours comptent"
                },
                "vi": {
                  "text": "Chưa: còn cần lý do và khiếu nại"
                }
              }
            }
          ],
          "state": null
        },
        {
          "id": "click-approve",
          "label": "What if a person approves every AI decision in one second?",
          "question": "Is a human really deciding?",
          "why": "Oversight needs time, information and the power to say no. Without them it is only a signature.",
          "translations": {
            "fr": {
              "label": "Et si une personne valide chaque décision de l’IA en une seconde ?",
              "question": "Un humain décide-t-il vraiment ?",
              "why": "Contrôler demande du temps, des informations et le pouvoir de dire non. Sinon, ce n’est qu’une signature."
            },
            "vi": {
              "label": "Nếu con người duyệt mọi quyết định của AI trong một giây?",
              "question": "Có thật là con người quyết định không?",
              "why": "Giám sát cần thời gian, thông tin và quyền nói không. Thiếu những điều đó thì chỉ là chữ ký."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": true,
              "text": "No, only on paper",
              "translations": {
                "fr": {
                  "text": "Non, seulement sur le papier"
                },
                "vi": {
                  "text": "Không, chỉ trên giấy tờ"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "Yes, they clicked",
              "translations": {
                "fr": {
                  "text": "Oui, elle a cliqué"
                },
                "vi": {
                  "text": "Có, họ đã bấm"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "Yes, if it is a manager",
              "translations": {
                "fr": {
                  "text": "Oui, si c’est un chef"
                },
                "vi": {
                  "text": "Có, nếu đó là quản lý"
                }
              }
            }
          ],
          "state": null
        }
      ],
      "recall": [
        {
          "id": "can-should",
          "question": "“AI can do it” is true. What still needs an answer?",
          "why": "Ability is about technology. Should is about people and values.",
          "translations": {
            "fr": {
              "question": "« L’IA peut le faire » est vrai. Quelle question reste ouverte ?",
              "why": "Pouvoir relève de la technique. Devoir relève des gens et des valeurs."
            },
            "vi": {
              "question": "“AI làm được” là đúng. Còn câu hỏi nào chưa trả lời?",
              "why": "Làm được là chuyện công nghệ. Nên làm là chuyện con người và giá trị."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "What is it called?",
              "translations": {
                "fr": {
                  "text": "Comment s’appelle-t-elle ?"
                },
                "vi": {
                  "text": "Tên nó là gì?"
                }
              }
            },
            {
              "id": "b",
              "correct": true,
              "text": "Should it?",
              "translations": {
                "fr": {
                  "text": "Le doit-elle ?"
                },
                "vi": {
                  "text": "Có nên không?"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "How fast is it?",
              "translations": {
                "fr": {
                  "text": "À quelle vitesse ?"
                },
                "vi": {
                  "text": "Nhanh cỡ nào?"
                }
              }
            }
          ]
        },
        {
          "id": "fair-process",
          "question": "What should a person get when AI helped reject them?",
          "why": "Reasons and a real appeal let mistakes be found and fixed.",
          "translations": {
            "fr": {
              "question": "À quoi a droit une personne refusée avec l’aide d’une IA ?",
              "why": "Des raisons et un vrai recours permettent de corriger les erreurs."
            },
            "vi": {
              "question": "Người bị loại với sự trợ giúp của AI nên được gì?",
              "why": "Có lý do và quyền khiếu nại thật thì mới tìm và sửa được sai sót."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "A faster rejection",
              "translations": {
                "fr": {
                  "text": "Un refus plus rapide"
                },
                "vi": {
                  "text": "Bị loại nhanh hơn"
                }
              }
            },
            {
              "id": "b",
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
            },
            {
              "id": "c",
              "correct": true,
              "text": "A reason and a human to appeal to",
              "translations": {
                "fr": {
                  "text": "Une raison et un recours humain"
                },
                "vi": {
                  "text": "Lý do và một người để khiếu nại"
                }
              }
            }
          ]
        }
      ]
    },
    "practice": {
      "question": "Who should do this?",
      "translations": {
        "fr": {
          "question": "Qui doit faire ça ?"
        },
        "vi": {
          "question": "Ai nên làm việc này?"
        }
      },
      "options": [
        {
          "id": "alone",
          "text": "AI can act alone",
          "means": "A mistake is small and easy to undo",
          "translations": {
            "fr": {
              "text": "L’IA seule",
              "means": "Une erreur est minime et facile à corriger"
            },
            "vi": {
              "text": "AI tự làm được",
              "means": "Sai cũng nhỏ và dễ sửa"
            }
          }
        },
        {
          "id": "helps",
          "text": "AI helps, a person decides",
          "means": "AI is useful, but a mistake affects somebody’s life",
          "translations": {
            "fr": {
              "text": "L’IA aide, un humain décide",
              "means": "L’IA est utile, mais une erreur touche la vie de quelqu’un"
            },
            "vi": {
              "text": "AI giúp, người quyết",
              "means": "AI có ích, nhưng sai sẽ ảnh hưởng đời người khác"
            }
          }
        },
        {
          "id": "human",
          "text": "People only",
          "means": "It is about values, freedom or care",
          "translations": {
            "fr": {
              "text": "Humains seulement",
              "means": "Il s’agit de valeurs, de liberté ou d’attention aux autres"
            },
            "vi": {
              "text": "Chỉ con người",
              "means": "Liên quan đến giá trị, tự do hoặc tình người"
            }
          }
        }
      ],
      "items": [
        {
          "id": "q1",
          "answer": "alone",
          "hint": "How bad is an error?",
          "text": "Turning on the corridor lights when it gets dark",
          "why": "Low stakes, and there is a switch.",
          "translations": {
            "fr": {
              "text": "Allumer le couloir quand il fait sombre",
              "why": "Enjeu faible, et il y a un interrupteur.",
              "hint": "L’erreur est-elle grave ?"
            },
            "vi": {
              "text": "Bật đèn hành lang khi trời tối",
              "why": "Hậu quả nhỏ và có công tắc.",
              "hint": "Sai thì tệ cỡ nào?"
            }
          }
        },
        {
          "id": "q2",
          "answer": "helps",
          "hint": "Is there a way to appeal?",
          "text": "Flagging a bank payment that may be fraud",
          "why": "Speed helps, but a blocked customer needs a person to call.",
          "translations": {
            "fr": {
              "text": "Signaler un paiement peut-être frauduleux",
              "why": "La rapidité aide, mais un client bloqué doit joindre quelqu’un.",
              "hint": "Existe-t-il un recours ?"
            },
            "vi": {
              "text": "Cảnh báo giao dịch có thể gian lận",
              "why": "Nhanh là tốt, nhưng khách bị khóa cần gọi được người thật.",
              "hint": "Có cách khiếu nại không?"
            }
          }
        },
        {
          "id": "q3",
          "answer": "human",
          "hint": "Is it about values and relationships?",
          "text": "Choosing who in the family will care for Grandpa",
          "why": "It is about love, duty and talking together.",
          "translations": {
            "fr": {
              "text": "Choisir qui s’occupera de Papi dans la famille",
              "why": "C’est une question d’amour, de devoir et de dialogue.",
              "hint": "Est-ce une question de valeurs et de liens ?"
            },
            "vi": {
              "text": "Chọn ai trong nhà chăm sóc ông",
              "why": "Đây là chuyện yêu thương, bổn phận và trò chuyện.",
              "hint": "Đây có phải chuyện giá trị và tình cảm không?"
            }
          }
        },
        {
          "id": "q4",
          "answer": "helps",
          "hint": null,
          "text": "Warning a teacher that a student may drop out",
          "why": "The warning starts a talk. It mustn’t become a label.",
          "translations": {
            "fr": {
              "text": "Avertir un professeur qu’un élève risque de décrocher",
              "why": "L’alerte ouvre une discussion. Elle ne doit pas devenir une étiquette."
            },
            "vi": {
              "text": "Báo thầy cô rằng một học sinh có thể bỏ học",
              "why": "Cảnh báo mở đầu cuộc trò chuyện, không được thành nhãn dán."
            }
          }
        },
        {
          "id": "q5",
          "answer": "alone",
          "hint": null,
          "text": "Suggesting subtitles for a cooking video",
          "why": "A wrong word is annoying, not harmful.",
          "translations": {
            "fr": {
              "text": "Proposer des sous-titres pour une vidéo de cuisine",
              "why": "Un mot faux est gênant, pas dangereux."
            },
            "vi": {
              "text": "Gợi ý phụ đề cho video nấu ăn",
              "why": "Sai một từ thì khó chịu chứ không hại."
            }
          }
        },
        {
          "id": "q6",
          "answer": "human",
          "hint": null,
          "text": "Forgiving a friend who hurt you",
          "why": "Forgiveness only means something if it comes from you.",
          "translations": {
            "fr": {
              "text": "Pardonner à un ami qui t’a blessé",
              "why": "Le pardon n’a de sens que s’il vient de toi."
            },
            "vi": {
              "text": "Tha thứ cho người bạn làm em tổn thương",
              "why": "Tha thứ chỉ có ý nghĩa khi đến từ em."
            }
          }
        },
        {
          "id": "q7",
          "answer": "helps",
          "hint": null,
          "text": "Estimating which patients need urgent care first",
          "why": "It can spot patterns; medical staff see the person and take responsibility.",
          "translations": {
            "fr": {
              "text": "Estimer quels patients soigner en urgence",
              "why": "Elle repère des régularités ; les soignants voient la personne et sont responsables."
            },
            "vi": {
              "text": "Ước tính bệnh nhân nào cần cấp cứu trước",
              "why": "Nó thấy quy luật; nhân viên y tế thấy con người và chịu trách nhiệm."
            }
          }
        },
        {
          "id": "q8",
          "answer": "human",
          "hint": null,
          "text": "Deciding which values your country’s laws should protect",
          "why": "In a democracy, people debate that and vote.",
          "translations": {
            "fr": {
              "text": "Décider des valeurs que les lois doivent protéger",
              "why": "En démocratie, les citoyens en débattent et votent."
            },
            "vi": {
              "text": "Quyết định luật pháp nên bảo vệ giá trị nào",
              "why": "Trong nền dân chủ, người dân tranh luận và bỏ phiếu về điều đó."
            }
          }
        }
      ]
    }
  },
  {
    "slug": "credit-and-copyright",
    "level": "high_school",
    "unit": 6,
    "number": 7,
    "mode": "story",
    "minutes": 12,
    "worked_example": null,
    "title": "Credit and copyright",
    "summary": "Help Jonas publish a song made partly with AI, fairly and openly.",
    "goal": "Publish work made with AI fairly: with permission, credit and honesty.",
    "task": "Jonas wants to publish his song. In each of the 4 scenes, choose what is fair to everybody involved.",
    "hook": "Jonas made a track: his lyrics, an AI beat, and a voice that sounds just like a famous singer. He’s about to hit Publish.",
    "big_idea": "Copyright protects what people create. Purely AI-made output often has little or no protection, while your own contribution may have it. The details depend on your country and are still changing, and the tool’s terms matter too. Law is the minimum. Fairness adds more: credit your sources, ask before you use somebody’s voice or face, and say what AI did.",
    "mission": "Find the terms of use of one AI tool. Who may use what you make, and can it be sold? Write it in two sentences a friend would understand.",
    "translations": {
      "fr": {
        "title": "Crédit et droit d’auteur",
        "summary": "Aide Jonas à publier une chanson en partie faite avec l’IA, honnêtement.",
        "goal": "Publier une œuvre faite avec l’IA de façon juste : autorisation, crédit et honnêteté.",
        "task": "Jonas veut publier sa chanson. Dans chacune des 4 scènes, choisis ce qui est juste pour tous.",
        "hook": "Jonas a fait un morceau : ses paroles, un rythme d’IA et une voix identique à celle d’une chanteuse célèbre. Il va cliquer sur Publier.",
        "big_idea": "Le droit d’auteur protège ce que créent des personnes. Un contenu purement généré est souvent peu ou pas protégé, alors que ton apport peut l’être. Les détails dépendent du pays et évoluent encore ; les conditions de l’outil comptent aussi. La loi est un minimum. L’équité va plus loin : cite tes sources, demande avant d’utiliser une voix ou un visage, et dis ce que l’IA a fait.",
        "mission": "Trouve les conditions d’un outil d’IA. Qui peut utiliser ce que tu crées, et peut-on le vendre ? Résume en deux phrases claires."
      },
      "vi": {
        "title": "Ghi công và bản quyền",
        "summary": "Giúp Jonas phát hành bài hát có một phần do AI làm, công bằng và minh bạch.",
        "goal": "Đăng tác phẩm có dùng AI một cách công bằng: xin phép, ghi công và trung thực.",
        "task": "Jonas muốn đăng bài hát. Ở mỗi cảnh trong 4 cảnh, chọn điều công bằng với mọi người liên quan.",
        "hook": "Jonas làm một bài hát: lời của mình, nhịp do AI, và giọng giống hệt ca sĩ nổi tiếng. Cậu sắp bấm Đăng.",
        "big_idea": "Bản quyền bảo vệ điều con người sáng tạo. Sản phẩm thuần túy do AI tạo thường ít hoặc không được bảo vệ, còn phần đóng góp của em thì có thể có. Chi tiết tùy từng nước và vẫn đang thay đổi, điều khoản của công cụ cũng quan trọng. Luật là mức tối thiểu. Công bằng đòi hỏi hơn: ghi nguồn, hỏi trước khi dùng giọng nói hay khuôn mặt ai đó, và nói rõ AI đã làm gì.",
        "mission": "Tìm điều khoản sử dụng của một công cụ AI. Ai được dùng thứ em tạo ra, có bán được không? Viết lại bằng hai câu dễ hiểu."
      }
    },
    "activity": {
      "mode": "story",
      "scenes": [
        {
          "id": "the-voice",
          "text": "The chorus is sung by an AI clone of a famous singer. She doesn’t know. What should Jonas do?",
          "translations": {
            "fr": {
              "text": "Le refrain est chanté par un clone IA d’une chanteuse célèbre. Elle l’ignore. Que doit faire Jonas ?"
            },
            "vi": {
              "text": "Điệp khúc do bản sao AI của ca sĩ nổi tiếng hát. Cô ấy không biết. Jonas nên làm gì?"
            }
          },
          "choices": [
            {
              "id": "a",
              "good": true,
              "text": "Record his own voice, or a friend who agrees",
              "result": "His friend Ana sings it, and it is better: it sounds like them.",
              "translations": {
                "fr": {
                  "text": "Enregistrer sa voix, ou celle d’un ami d’accord",
                  "result": "Son amie Ana le chante, et c’est mieux : ça leur ressemble."
                },
                "vi": {
                  "text": "Thu giọng mình hoặc của bạn đã đồng ý",
                  "result": "Bạn Ana hát, và hay hơn hẳn: nghe đúng chất của hai người."
                }
              }
            },
            {
              "id": "b",
              "good": false,
              "text": "Keep it and write “fan song”",
              "result": "A label isn’t permission. Choose again.",
              "translations": {
                "fr": {
                  "text": "Le garder et écrire « chanson de fan »",
                  "result": "Une étiquette n’est pas une autorisation. Choisis encore."
                },
                "vi": {
                  "text": "Giữ lại và ghi “nhạc fan”",
                  "result": "Ghi nhãn không phải là xin phép. Chọn lại nhé."
                }
              }
            },
            {
              "id": "c",
              "good": false,
              "text": "Keep it: a clone isn’t really her",
              "result": "Her voice is part of her identity and her work. Choose again.",
              "translations": {
                "fr": {
                  "text": "Le garder : un clone n’est pas elle",
                  "result": "Sa voix fait partie de son identité et de son travail. Choisis encore."
                },
                "vi": {
                  "text": "Giữ lại: bản sao đâu phải cô ấy",
                  "result": "Giọng nói là một phần con người và công việc của cô. Chọn lại nhé."
                }
              }
            }
          ]
        },
        {
          "id": "the-sample",
          "text": "The beat contains a guitar riff Jonas uploaded from an old record. What now?",
          "translations": {
            "fr": {
              "text": "Le rythme contient un riff de guitare tiré d’un vieux disque. Que faire ?"
            },
            "vi": {
              "text": "Nhịp có đoạn guitar Jonas lấy từ đĩa hát cũ. Giờ sao?"
            }
          },
          "choices": [
            {
              "id": "a",
              "good": false,
              "text": "Leave it: AI changed the sound",
              "result": "A changed sample can still need permission. Choose again.",
              "translations": {
                "fr": {
                  "text": "Le laisser : l’IA a modifié le son",
                  "result": "Un extrait modifié peut encore exiger un accord. Choisis encore."
                },
                "vi": {
                  "text": "Để nguyên: AI đã đổi âm thanh rồi",
                  "result": "Đoạn nhạc đã chỉnh vẫn có thể cần xin phép. Chọn lại nhé."
                }
              }
            },
            {
              "id": "b",
              "good": true,
              "text": "Replace it, or get a licence",
              "result": "He finds a riff with an open licence and notes who made it.",
              "translations": {
                "fr": {
                  "text": "Le remplacer ou obtenir une licence",
                  "result": "Il trouve un riff sous licence libre et note son auteur."
                },
                "vi": {
                  "text": "Thay đoạn khác hoặc xin cấp phép",
                  "result": "Cậu tìm được đoạn guitar có giấy phép mở và ghi lại tác giả."
                }
              }
            },
            {
              "id": "c",
              "good": false,
              "text": "Leave it: the record is old",
              "result": "Copyright can last for decades after the maker dies. Choose again.",
              "translations": {
                "fr": {
                  "text": "Le laisser : le disque est vieux",
                  "result": "Le droit d’auteur peut durer des décennies après la mort. Choisis encore."
                },
                "vi": {
                  "text": "Để nguyên: đĩa cũ lắm rồi",
                  "result": "Bản quyền có thể kéo dài nhiều chục năm sau khi tác giả mất. Chọn lại nhé."
                }
              }
            }
          ]
        },
        {
          "id": "the-terms",
          "text": "Jonas wants to sell the track. The AI beat tool is a free version. First step?",
          "translations": {
            "fr": {
              "text": "Jonas veut vendre le morceau. L’outil de rythme est une version gratuite. Première étape ?"
            },
            "vi": {
              "text": "Jonas muốn bán bài hát. Công cụ tạo nhịp là bản miễn phí. Bước đầu tiên?"
            }
          },
          "choices": [
            {
              "id": "a",
              "good": false,
              "text": "Ask the chatbot if it is legal",
              "result": "It may be wrong about your country and this tool. Choose again.",
              "translations": {
                "fr": {
                  "text": "Demander au chatbot si c’est légal",
                  "result": "Il peut se tromper sur ton pays et sur l’outil. Choisis encore."
                },
                "vi": {
                  "text": "Hỏi chatbot xem có hợp pháp không",
                  "result": "Nó có thể sai về nước em và công cụ này. Chọn lại nhé."
                }
              }
            },
            {
              "id": "b",
              "good": false,
              "text": "Sell it: he pressed the button",
              "result": "Clicking isn’t the same as owning all rights. Choose again.",
              "translations": {
                "fr": {
                  "text": "Le vendre : c’est lui qui a cliqué",
                  "result": "Cliquer ne donne pas tous les droits. Choisis encore."
                },
                "vi": {
                  "text": "Bán luôn: cậu là người bấm nút",
                  "result": "Bấm nút không có nghĩa là có mọi quyền. Chọn lại nhé."
                }
              }
            },
            {
              "id": "c",
              "good": true,
              "text": "Read what the terms say about selling",
              "result": "The free version is for personal use only. Good to know before, not after.",
              "translations": {
                "fr": {
                  "text": "Lire ce que disent les conditions sur la vente",
                  "result": "La version gratuite est réservée à l’usage personnel. Mieux vaut le savoir avant."
                },
                "vi": {
                  "text": "Đọc điều khoản nói gì về việc bán",
                  "result": "Bản miễn phí chỉ dùng cho cá nhân. Biết trước vẫn hơn biết sau."
                }
              }
            }
          ]
        },
        {
          "id": "the-credits",
          "text": "Ready! What goes in the credits?",
          "translations": {
            "fr": {
              "text": "C’est prêt ! Que mettre dans les crédits ?"
            },
            "vi": {
              "text": "Xong rồi! Ghi gì ở phần ghi công?"
            }
          },
          "choices": [
            {
              "id": "a",
              "good": true,
              "text": "Lyrics: Jonas. Voice: Ana. Riff: its author. Beat: AI tool.",
              "result": "Everybody is named and listeners know what they hear.",
              "translations": {
                "fr": {
                  "text": "Paroles : Jonas. Voix : Ana. Riff : son auteur. Rythme : outil d’IA.",
                  "result": "Tout le monde est cité et le public sait ce qu’il écoute."
                },
                "vi": {
                  "text": "Lời: Jonas. Giọng: Ana. Guitar: tên tác giả. Nhịp: công cụ AI.",
                  "result": "Ai cũng được ghi tên và người nghe biết mình đang nghe gì."
                }
              }
            },
            {
              "id": "b",
              "good": false,
              "text": "“Made by AI”",
              "result": "That hides the people who did most of it. Choose again.",
              "translations": {
                "fr": {
                  "text": "« Fait par une IA »",
                  "result": "Cela cache les gens qui ont fait l’essentiel. Choisis encore."
                },
                "vi": {
                  "text": "“Do AI làm”",
                  "result": "Vậy là che mất những người làm phần lớn. Chọn lại nhé."
                }
              }
            },
            {
              "id": "c",
              "good": false,
              "text": "“All by Jonas”",
              "result": "Ana and the guitarist would disagree. Choose again.",
              "translations": {
                "fr": {
                  "text": "« Tout par Jonas »",
                  "result": "Ana et le guitariste ne seraient pas d’accord. Choisis encore."
                },
                "vi": {
                  "text": "“Tất cả bởi Jonas”",
                  "result": "Ana và người chơi guitar sẽ không đồng ý. Chọn lại nhé."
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
        "question": "Someone types one short prompt and gets a picture. Is it automatically protected as their work?",
        "why": "Many legal systems look for human creative input, and a short prompt may not be enough. Rules differ and are changing, so check where you live.",
        "translations": {
          "fr": {
            "question": "Quelqu’un tape une courte consigne et obtient une image. Est-elle protégée d’office ?",
            "why": "Beaucoup de droits exigent un apport créatif humain, et une courte consigne peut ne pas suffire. Les règles varient et évoluent : vérifie pour ton pays."
          },
          "vi": {
            "question": "Ai đó gõ một câu lệnh ngắn và có bức hình. Nó có tự động được bảo hộ là tác phẩm của họ không?",
            "why": "Nhiều hệ thống pháp luật đòi hỏi đóng góp sáng tạo của con người, và một câu lệnh ngắn có thể chưa đủ. Luật khác nhau và đang thay đổi, hãy xem nơi em sống."
          }
        },
        "options": [
          {
            "id": "a",
            "correct": false,
            "text": "Yes, if it is beautiful",
            "translations": {
              "fr": {
                "text": "Oui, si elle est belle"
              },
              "vi": {
                "text": "Có, nếu nó đẹp"
              }
            }
          },
          {
            "id": "b",
            "correct": true,
            "text": "Often not: it depends on the country",
            "translations": {
              "fr": {
                "text": "Souvent non : ça dépend du pays"
              },
              "vi": {
                "text": "Thường là không: tùy từng nước"
              }
            }
          },
          {
            "id": "c",
            "correct": false,
            "text": "Yes, always",
            "translations": {
              "fr": {
                "text": "Oui, toujours"
              },
              "vi": {
                "text": "Có, luôn luôn"
              }
            }
          }
        ]
      },
      "what_ifs": [
        {
          "id": "school-project",
          "label": "What if it is only for a school project?",
          "question": "Does Jonas still need to name his sources?",
          "why": "Schools often have special exceptions for using works, but honesty about who did what always applies.",
          "translations": {
            "fr": {
              "label": "Et si c’est seulement pour un projet scolaire ?",
              "question": "Jonas doit-il quand même citer ses sources ?",
              "why": "L’école bénéficie souvent d’exceptions, mais dire qui a fait quoi reste indispensable."
            },
            "vi": {
              "label": "Nếu chỉ là dự án ở trường thì sao?",
              "question": "Jonas có còn cần ghi nguồn không?",
              "why": "Trường học thường có ngoại lệ khi sử dụng tác phẩm, nhưng luôn phải thật thà về việc ai làm gì."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "Only for songs",
              "translations": {
                "fr": {
                  "text": "Seulement pour les chansons"
                },
                "vi": {
                  "text": "Chỉ với bài hát"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "No, school is different",
              "translations": {
                "fr": {
                  "text": "Non, l’école, c’est différent"
                },
                "vi": {
                  "text": "Không, ở trường thì khác"
                }
              }
            },
            {
              "id": "c",
              "correct": true,
              "text": "Yes, credit still matters",
              "translations": {
                "fr": {
                  "text": "Oui, citer compte toujours"
                },
                "vi": {
                  "text": "Có, ghi công vẫn quan trọng"
                }
              }
            }
          ],
          "state": null
        },
        {
          "id": "trained-on-me",
          "label": "What if a tool learned from Jonas’s own songs without asking?",
          "question": "How do people see this today?",
          "why": "Artists, companies and courts disagree about training data, and laws are still developing. You can form your own view.",
          "translations": {
            "fr": {
              "label": "Et si un outil avait appris des chansons de Jonas sans demander ?",
              "question": "Comment voit-on cela aujourd’hui ?",
              "why": "Artistes, entreprises et tribunaux sont divisés sur les données d’entraînement, et les lois évoluent. Forge-toi ton avis."
            },
            "vi": {
              "label": "Nếu công cụ học từ nhạc của Jonas mà không hỏi?",
              "question": "Hiện nay người ta nhìn nhận điều này thế nào?",
              "why": "Nghệ sĩ, công ty và tòa án còn bất đồng về dữ liệu huấn luyện, luật vẫn đang hình thành. Em có thể tự có quan điểm."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": true,
              "text": "It is still being argued over",
              "translations": {
                "fr": {
                  "text": "C’est encore débattu"
                },
                "vi": {
                  "text": "Vẫn còn tranh cãi"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "It is impossible",
              "translations": {
                "fr": {
                  "text": "C’est impossible"
                },
                "vi": {
                  "text": "Điều đó không thể xảy ra"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "Everyone agrees it is fine",
              "translations": {
                "fr": {
                  "text": "Tout le monde trouve ça bien"
                },
                "vi": {
                  "text": "Ai cũng thấy ổn"
                }
              }
            }
          ],
          "state": null
        }
      ],
      "recall": [
        {
          "id": "voice",
          "question": "You want to use a real person’s voice with AI. What comes first?",
          "why": "A voice belongs to a person, famous or not.",
          "translations": {
            "fr": {
              "question": "Tu veux utiliser la voix d’une vraie personne avec l’IA. Que faire d’abord ?",
              "why": "Une voix appartient à quelqu’un, célèbre ou non."
            },
            "vi": {
              "question": "Em muốn dùng giọng người thật với AI. Điều gì trước tiên?",
              "why": "Giọng nói thuộc về một con người, nổi tiếng hay không."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "A better microphone",
              "translations": {
                "fr": {
                  "text": "Un meilleur micro"
                },
                "vi": {
                  "text": "Micro tốt hơn"
                }
              }
            },
            {
              "id": "b",
              "correct": true,
              "text": "Their permission",
              "translations": {
                "fr": {
                  "text": "Son autorisation"
                },
                "vi": {
                  "text": "Sự đồng ý của họ"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "A funny title",
              "translations": {
                "fr": {
                  "text": "Un titre drôle"
                },
                "vi": {
                  "text": "Một cái tên hài hước"
                }
              }
            }
          ]
        },
        {
          "id": "law-min",
          "question": "Something is legal. Is it always fair?",
          "why": "Law sets a minimum. Credit and consent go further.",
          "translations": {
            "fr": {
              "question": "C’est légal. Est-ce toujours juste ?",
              "why": "La loi fixe un minimum. Citer et demander vont plus loin."
            },
            "vi": {
              "question": "Điều hợp pháp có luôn công bằng không?",
              "why": "Luật đặt mức tối thiểu. Ghi công và xin phép đi xa hơn."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "Only online",
              "translations": {
                "fr": {
                  "text": "Seulement en ligne"
                },
                "vi": {
                  "text": "Chỉ trên mạng"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "Yes, always",
              "translations": {
                "fr": {
                  "text": "Oui, toujours"
                },
                "vi": {
                  "text": "Có, luôn luôn"
                }
              }
            },
            {
              "id": "c",
              "correct": true,
              "text": "No, fairness can ask for more",
              "translations": {
                "fr": {
                  "text": "Non, l’équité peut exiger plus"
                },
                "vi": {
                  "text": "Không, công bằng có thể đòi hỏi hơn"
                }
              }
            }
          ]
        }
      ]
    },
    "practice": {
      "question": "Is this fair to do?",
      "translations": {
        "fr": {
          "question": "Est-ce correct de faire ça ?"
        },
        "vi": {
          "question": "Làm vậy có đúng không?"
        }
      },
      "options": [
        {
          "id": "ok",
          "text": "Fine, with credit",
          "means": "It is already allowed; say where it comes from",
          "translations": {
            "fr": {
              "text": "D’accord, en citant",
              "means": "C’est déjà autorisé ; dis d’où ça vient"
            },
            "vi": {
              "text": "Được, có ghi công",
              "means": "Đã được phép sẵn; chỉ cần ghi rõ nguồn"
            }
          }
        },
        {
          "id": "ask",
          "text": "Get permission first",
          "means": "It uses somebody else’s work or voice",
          "translations": {
            "fr": {
              "text": "Demander l’accord d’abord",
              "means": "Ça utilise l’œuvre ou la voix de quelqu’un"
            },
            "vi": {
              "text": "Xin phép trước",
              "means": "Dùng tác phẩm hoặc giọng của người khác"
            }
          }
        },
        {
          "id": "no",
          "text": "Don’t do it",
          "means": "It tricks people or hurts somebody",
          "translations": {
            "fr": {
              "text": "Ne pas le faire",
              "means": "Ça trompe les gens ou blesse quelqu’un"
            },
            "vi": {
              "text": "Không làm",
              "means": "Lừa người khác hoặc làm tổn thương ai đó"
            }
          }
        }
      ],
      "items": [
        {
          "id": "q1",
          "answer": "ok",
          "hint": "What does the licence say?",
          "text": "Using a photo with a CC BY licence in your blog",
          "why": "CC BY allows reuse if you name the author.",
          "translations": {
            "fr": {
              "text": "Utiliser une photo sous licence CC BY dans ton blog",
              "why": "CC BY permet la réutilisation si tu cites l’auteur.",
              "hint": "Que dit la licence ?"
            },
            "vi": {
              "text": "Dùng ảnh có giấy phép CC BY trong blog",
              "why": "CC BY cho dùng lại nếu ghi tên tác giả.",
              "hint": "Giấy phép nói gì?"
            }
          }
        },
        {
          "id": "q2",
          "answer": "ask",
          "hint": "Who made the original?",
          "text": "Turning a classmate’s drawing into an AI animation",
          "why": "It is their work, so it is their choice.",
          "translations": {
            "fr": {
              "text": "Animer avec l’IA le dessin d’un camarade",
              "why": "C’est son œuvre, donc son choix.",
              "hint": "Qui a fait l’original ?"
            },
            "vi": {
              "text": "Dùng AI biến tranh của bạn thành hoạt hình",
              "why": "Đó là tác phẩm của bạn nên bạn quyết định.",
              "hint": "Ai làm bản gốc?"
            }
          }
        },
        {
          "id": "q3",
          "answer": "no",
          "hint": "Would this person agree?",
          "text": "Publishing an AI voice clone of your teacher as a joke",
          "why": "It uses a person’s voice against their will and can do real harm.",
          "translations": {
            "fr": {
              "text": "Publier un clone vocal de ton professeur pour rire",
              "why": "C’est utiliser la voix de quelqu’un contre son gré, avec de vrais dégâts.",
              "hint": "Cette personne serait-elle d’accord ?"
            },
            "vi": {
              "text": "Đăng bản giọng AI giả thầy cô để đùa",
              "why": "Đó là dùng giọng người khác trái ý họ và có thể gây hại thật.",
              "hint": "Người đó có đồng ý không?"
            }
          }
        },
        {
          "id": "q4",
          "answer": "ok",
          "hint": null,
          "text": "Asking AI to fix the grammar of your own essay, where that is allowed, and noting it",
          "why": "Your work, an allowed tool and an honest note.",
          "translations": {
            "fr": {
              "text": "Faire corriger ton texte par l’IA, si c’est permis, et le signaler",
              "why": "Ton travail, un outil permis et une mention honnête."
            },
            "vi": {
              "text": "Nhờ AI sửa ngữ pháp bài của em khi được phép, và ghi rõ",
              "why": "Bài của em, công cụ được phép và lời ghi chú thật thà."
            }
          }
        },
        {
          "id": "q5",
          "answer": "ask",
          "hint": null,
          "text": "Selling T-shirts with a graffiti artist’s design",
          "why": "Being in the street doesn’t make it free to sell.",
          "translations": {
            "fr": {
              "text": "Vendre des T-shirts avec le dessin d’un graffeur",
              "why": "Être dans la rue ne le rend pas libre à la vente."
            },
            "vi": {
              "text": "Bán áo phông in hình của họa sĩ graffiti",
              "why": "Ở ngoài đường không có nghĩa là được tự do bán."
            }
          }
        },
        {
          "id": "q6",
          "answer": "no",
          "hint": null,
          "text": "Entering an AI picture in a contest for hand-drawn art without saying so",
          "why": "It breaks the rules and is unfair to the others.",
          "translations": {
            "fr": {
              "text": "Présenter en cachette une image d’IA à un concours de dessin à la main",
              "why": "C’est contraire aux règles et injuste pour les autres."
            },
            "vi": {
              "text": "Lén nộp tranh AI cho cuộc thi vẽ tay",
              "why": "Vừa phạm luật vừa bất công với người khác."
            }
          }
        },
        {
          "id": "q7",
          "answer": "ok",
          "hint": null,
          "text": "Quoting two lines of a poem in an essay, with the poet’s name",
          "why": "Short quotes with a source are usually allowed.",
          "translations": {
            "fr": {
              "text": "Citer deux vers dans une dissertation, avec le nom du poète",
              "why": "Les courtes citations avec source sont généralement permises."
            },
            "vi": {
              "text": "Trích hai câu thơ trong bài luận, ghi tên nhà thơ",
              "why": "Trích dẫn ngắn có ghi nguồn thường được phép."
            }
          }
        },
        {
          "id": "q8",
          "answer": "ask",
          "hint": null,
          "text": "Training a small model on your choir’s recordings",
          "why": "Every singer’s voice is in there, so every singer has a say.",
          "translations": {
            "fr": {
              "text": "Entraîner un petit modèle sur les enregistrements de ta chorale",
              "why": "La voix de chacun s’y trouve : chacun a son mot à dire."
            },
            "vi": {
              "text": "Huấn luyện mô hình nhỏ bằng bản thu của dàn hợp xướng",
              "why": "Trong đó có giọng của từng người nên ai cũng có quyền lên tiếng."
            }
          }
        }
      ]
    }
  },
  {
    "slug": "designed-to-keep-you-there",
    "level": "high_school",
    "unit": 7,
    "number": 8,
    "mode": "sort",
    "minutes": 12,
    "worked_example": null,
    "title": "Designed to keep you there",
    "summary": "Tell the features that pull you back from the ones that leave you in charge.",
    "goal": "Spot the design tricks that keep you in an app longer than you wanted.",
    "task": "Look at each app feature. Does it pull you to stay, or leave you in charge? Sort all 8 cards.",
    "hook": "You opened the app to check one message. That was 47 minutes ago. Was it weak willpower, or good design?",
    "big_idea": "Many free apps earn money from attention, so teams test which design keeps people longer. Endless scrolling removes the stopping point, streaks make leaving feel like losing, and a feed’s AI learns what holds you. Knowing the trick weakens it. Changing the setting works better still, because you no longer need willpower every time.",
    "mission": "Write down your screen time. Change one setting: notifications, autoplay or a grey screen. Compare after seven days.",
    "translations": {
      "fr": {
        "title": "Conçu pour te retenir",
        "summary": "Distingue ce qui te retient de ce qui te laisse maître.",
        "goal": "Repérer les astuces qui te gardent sur une appli plus longtemps que prévu.",
        "task": "Regarde chaque fonction. Te pousse-t-elle à rester, ou te laisse-t-elle décider ? Trie les 8 cartes.",
        "hook": "Tu as ouvert l’appli pour lire un message. C’était il y a 47 minutes. Manque de volonté ou bon design ?",
        "big_idea": "Beaucoup d’applis gratuites vivent de l’attention : des équipes testent ce qui retient le plus. Le défilement infini supprime le point d’arrêt, les séries font de l’arrêt une perte, et l’IA du fil apprend ce qui te capte. Connaître le truc l’affaiblit. Changer le réglage est encore mieux : plus besoin de volonté à chaque fois.",
        "mission": "Note ton temps d’écran. Change un réglage : notifications, lecture auto ou écran gris. Compare après sept jours."
      },
      "vi": {
        "title": "Thiết kế để giữ chân em",
        "summary": "Phân biệt tính năng lôi kéo em với tính năng để em làm chủ.",
        "goal": "Nhận ra mẹo thiết kế giữ em trong ứng dụng lâu hơn em muốn.",
        "task": "Xem từng tính năng. Nó lôi kéo em ở lại, hay để em làm chủ? Xếp cả 8 thẻ.",
        "hook": "Em mở ứng dụng để xem một tin nhắn. Đã 47 phút trôi qua. Do em yếu lòng hay do thiết kế quá khéo?",
        "big_idea": "Nhiều ứng dụng miễn phí kiếm tiền từ sự chú ý nên họ thử xem thiết kế nào giữ chân lâu nhất. Cuộn vô tận xóa mất điểm dừng, chuỗi ngày khiến nghỉ một hôm cũng thấy mất mát, còn AI của bảng tin học xem điều gì giữ em lại. Biết mánh thì nó yếu đi. Đổi cài đặt còn tốt hơn vì em không cần đến ý chí mỗi lần.",
        "mission": "Ghi lại thời gian dùng màn hình. Đổi một cài đặt: thông báo, tự phát hoặc màn hình xám. So sánh sau bảy ngày."
      }
    },
    "activity": {
      "mode": "sort",
      "bins": [
        {
          "id": "pull",
          "label": "Pulls you to stay",
          "means": "Pressure, or no end in sight",
          "translations": {
            "fr": {
              "label": "Te pousse à rester",
              "means": "De la pression, ou pas de fin"
            },
            "vi": {
              "label": "Lôi kéo em ở lại",
              "means": "Gây áp lực, hoặc không có điểm dừng"
            }
          }
        },
        {
          "id": "charge",
          "label": "Leaves you in charge",
          "means": "It shows an end or lets you choose",
          "translations": {
            "fr": {
              "label": "Te laisse maître",
              "means": "Ça montre une fin ou te laisse choisir"
            },
            "vi": {
              "label": "Để em làm chủ",
              "means": "Có điểm dừng hoặc để em chọn"
            }
          }
        }
      ],
      "cards": [
        {
          "id": "infinite",
          "emoji": "♾️",
          "bin": "pull",
          "label": "A feed that never ends",
          "why": "There is no last page, so nothing tells you to stop.",
          "translations": {
            "fr": {
              "label": "Un fil qui ne finit jamais",
              "why": "Sans dernière page, rien ne te dit d’arrêter."
            },
            "vi": {
              "label": "Bảng tin không bao giờ hết",
              "why": "Không có trang cuối nên chẳng có gì nhắc em dừng."
            }
          }
        },
        {
          "id": "your-limit",
          "emoji": "⏲️",
          "bin": "charge",
          "label": "A time limit you set yourself",
          "why": "You decided in a calm moment.",
          "translations": {
            "fr": {
              "label": "Une limite de temps fixée par toi",
              "why": "Tu as décidé à tête reposée."
            },
            "vi": {
              "label": "Giới hạn thời gian em tự đặt",
              "why": "Em quyết định lúc đang bình tĩnh."
            }
          }
        },
        {
          "id": "digest",
          "emoji": "📬",
          "bin": "charge",
          "label": "One summary of notifications at 6 p.m.",
          "why": "You check once, when you choose.",
          "translations": {
            "fr": {
              "label": "Un seul résumé des notifications à 18 h",
              "why": "Tu regardes une fois, quand tu l’as décidé."
            },
            "vi": {
              "label": "Gom thông báo một lần lúc 6 giờ tối",
              "why": "Em xem một lần, vào lúc em chọn."
            }
          }
        },
        {
          "id": "streak",
          "emoji": "🔥",
          "bin": "pull",
          "label": "“Don’t lose your 90-day streak!”",
          "why": "It turns a day off into a loss.",
          "translations": {
            "fr": {
              "label": "« Ne perds pas ta série de 90 jours ! »",
              "why": "Un jour de repos devient une perte."
            },
            "vi": {
              "label": "“Đừng để mất chuỗi 90 ngày!”",
              "why": "Nó biến một ngày nghỉ thành mất mát."
            }
          }
        },
        {
          "id": "typing",
          "emoji": "💬",
          "bin": "pull",
          "label": "“3 people are looking at your profile right now”",
          "why": "It makes you curious without telling you anything useful.",
          "translations": {
            "fr": {
              "label": "« 3 personnes regardent ton profil en ce moment »",
              "why": "Ça excite ta curiosité sans rien t’apprendre d’utile."
            },
            "vi": {
              "label": "“3 người đang xem trang của bạn”",
              "why": "Nó gợi tò mò mà chẳng cho em biết gì có ích."
            }
          }
        },
        {
          "id": "delete-easy",
          "emoji": "🚪",
          "bin": "charge",
          "label": "A clear “Delete my account” button",
          "why": "Easy to leave means you stay only if you want to.",
          "translations": {
            "fr": {
              "label": "Un bouton clair « Supprimer mon compte »",
              "why": "Si partir est facile, tu restes par choix."
            },
            "vi": {
              "label": "Nút “Xóa tài khoản” rõ ràng",
              "why": "Dễ rời đi nghĩa là em ở lại chỉ vì muốn."
            }
          }
        },
        {
          "id": "caught-up",
          "emoji": "✅",
          "bin": "charge",
          "label": "“You’re all caught up”",
          "why": "It gives you back a natural place to stop.",
          "translations": {
            "fr": {
              "label": "« Tu as tout vu »",
              "why": "Il te redonne un point d’arrêt naturel."
            },
            "vi": {
              "label": "“Bạn đã xem hết tin mới”",
              "why": "Nó trả lại cho em điểm dừng tự nhiên."
            }
          }
        },
        {
          "id": "sad-bye",
          "emoji": "🥺",
          "bin": "pull",
          "label": "A chatbot that says “Leaving already? I’ll be lonely”",
          "why": "Guilt is used to keep you. A program isn’t lonely.",
          "translations": {
            "fr": {
              "label": "Un chatbot qui dit « Tu pars déjà ? Je serai seul »",
              "why": "On joue sur la culpabilité. Un programme n’est pas seul."
            },
            "vi": {
              "label": "Chatbot nói “Đi sớm vậy? Tớ sẽ buồn lắm”",
              "why": "Nó dùng cảm giác tội lỗi để giữ em. Chương trình không biết cô đơn."
            }
          }
        }
      ]
    },
    "learning": {
      "prediction": {
        "id": "guess",
        "question": "What works best if you want less time on an app?",
        "why": "A changed setting works even when you are tired. Willpower has to win again every single time.",
        "translations": {
          "fr": {
            "question": "Qu’est-ce qui marche le mieux pour réduire le temps sur une appli ?",
            "why": "Un réglage agit même quand tu es fatigué. La volonté doit gagner à chaque fois."
          },
          "vi": {
            "question": "Muốn giảm thời gian dùng ứng dụng, cách nào hiệu quả nhất?",
            "why": "Cài đặt đã đổi thì có tác dụng cả lúc em mệt. Ý chí thì lần nào cũng phải thắng lại từ đầu."
          }
        },
        "options": [
          {
            "id": "a",
            "correct": true,
            "text": "Changing the settings",
            "translations": {
              "fr": {
                "text": "Changer les réglages"
              },
              "vi": {
                "text": "Đổi cài đặt"
              }
            }
          },
          {
            "id": "b",
            "correct": false,
            "text": "Scrolling faster",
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
            "id": "c",
            "correct": false,
            "text": "Promising to be stronger",
            "translations": {
              "fr": {
                "text": "Promettre d’être plus fort"
              },
              "vi": {
                "text": "Hứa sẽ cứng rắn hơn"
              }
            }
          }
        ]
      },
      "what_ifs": [
        {
          "id": "good-streak",
          "label": "What if the streak is in a language app?",
          "question": "Is it still a pull?",
          "why": "The goal may be yours, but the trick is the same. Ask whether you come to learn or to protect a number.",
          "translations": {
            "fr": {
              "label": "Et si la série est dans une appli de langues ?",
              "question": "Est-ce encore un moyen de te retenir ?",
              "why": "L’objectif est peut-être le tien, mais le truc est le même. Viens-tu apprendre ou protéger un nombre ?"
            },
            "vi": {
              "label": "Nếu chuỗi ngày nằm trong ứng dụng học ngoại ngữ?",
              "question": "Nó có còn là lôi kéo không?",
              "why": "Mục tiêu có thể là của em nhưng mánh vẫn vậy. Hãy tự hỏi em vào để học hay để giữ một con số."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "No, learning apps don’t do that",
              "translations": {
                "fr": {
                  "text": "Non, pas les applis éducatives"
                },
                "vi": {
                  "text": "Không, ứng dụng học không làm vậy"
                }
              }
            },
            {
              "id": "b",
              "correct": true,
              "text": "Yes, even if the goal is good",
              "translations": {
                "fr": {
                  "text": "Oui, même si le but est bon"
                },
                "vi": {
                  "text": "Có, dù mục tiêu tốt"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "No, streaks are neutral",
              "translations": {
                "fr": {
                  "text": "Non, les séries sont neutres"
                },
                "vi": {
                  "text": "Không, chuỗi ngày là trung lập"
                }
              }
            }
          ],
          "state": null
        },
        {
          "id": "paid-app",
          "label": "What if you pay for the app?",
          "question": "Is it free of these tricks?",
          "why": "Paying removes one reason, but some paid apps still want you hooked. Judge the design, not the price.",
          "translations": {
            "fr": {
              "label": "Et si tu paies l’appli ?",
              "question": "Est-elle sans pièges ?",
              "why": "Payer enlève une raison, mais certaines applis payantes veulent aussi t’accrocher. Juge le design, pas le prix."
            },
            "vi": {
              "label": "Nếu em trả tiền cho ứng dụng thì sao?",
              "question": "Nó có hết mánh khóe không?",
              "why": "Trả tiền bớt đi một lý do, nhưng vài ứng dụng trả phí vẫn muốn em nghiện. Hãy xét thiết kế, không xét giá."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "Yes, if it is expensive",
              "translations": {
                "fr": {
                  "text": "Oui, si elle est chère"
                },
                "vi": {
                  "text": "Có, nếu nó đắt"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "Yes, always",
              "translations": {
                "fr": {
                  "text": "Oui, toujours"
                },
                "vi": {
                  "text": "Có, luôn luôn"
                }
              }
            },
            {
              "id": "c",
              "correct": true,
              "text": "Not necessarily",
              "translations": {
                "fr": {
                  "text": "Pas forcément"
                },
                "vi": {
                  "text": "Chưa chắc"
                }
              }
            }
          ],
          "state": null
        }
      ],
      "recall": [
        {
          "id": "why-design",
          "question": "Why do many free apps want you to stay longer?",
          "why": "More time means more adverts seen and more data.",
          "translations": {
            "fr": {
              "question": "Pourquoi tant d’applis gratuites veulent-elles te garder ?",
              "why": "Plus de temps, c’est plus de pubs vues et de données."
            },
            "vi": {
              "question": "Vì sao nhiều ứng dụng miễn phí muốn em ở lại lâu?",
              "why": "Càng lâu thì càng xem nhiều quảng cáo và để lại nhiều dữ liệu."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": true,
              "text": "Attention earns them money",
              "translations": {
                "fr": {
                  "text": "L’attention leur rapporte"
                },
                "vi": {
                  "text": "Sự chú ý mang lại tiền"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "They would miss you",
              "translations": {
                "fr": {
                  "text": "Tu leur manquerais"
                },
                "vi": {
                  "text": "Họ sẽ nhớ em"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "The law says so",
              "translations": {
                "fr": {
                  "text": "La loi l’exige"
                },
                "vi": {
                  "text": "Luật bắt thế"
                }
              }
            }
          ]
        },
        {
          "id": "spot-pull",
          "question": "Which is a sign of a pull?",
          "why": "Guilt, loss and missing stopping points are common pulls.",
          "translations": {
            "fr": {
              "question": "Quel est le signe d’une retenue ?",
              "why": "Culpabilité, perte et absence de point d’arrêt sont fréquentes."
            },
            "vi": {
              "question": "Đâu là dấu hiệu bị lôi kéo?",
              "why": "Cảm giác tội lỗi, mất mát và không có điểm dừng là mánh hay gặp."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "A clear off switch",
              "translations": {
                "fr": {
                  "text": "Un bouton d’arrêt clair"
                },
                "vi": {
                  "text": "Nút tắt rõ ràng"
                }
              }
            },
            {
              "id": "b",
              "correct": true,
              "text": "Leaving feels like losing",
              "translations": {
                "fr": {
                  "text": "Partir semble être une perte"
                },
                "vi": {
                  "text": "Rời đi thấy như mất mát"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "A daily summary",
              "translations": {
                "fr": {
                  "text": "Un résumé quotidien"
                },
                "vi": {
                  "text": "Bản tóm tắt hằng ngày"
                }
              }
            }
          ]
        }
      ]
    },
    "practice": {
      "question": "Does this feature pull you to stay, or leave you in charge?",
      "translations": {
        "fr": {
          "question": "Cette fonction te pousse-t-elle à rester, ou te laisse-t-elle décider ?"
        },
        "vi": {
          "question": "Tính năng này lôi kéo em ở lại, hay để em làm chủ?"
        }
      },
      "options": [
        {
          "id": "pull",
          "text": "Pulls you to stay",
          "means": "It uses pressure or surprise, or makes leaving hard",
          "translations": {
            "fr": {
              "text": "Te retient",
              "means": "Pression, surprise ou départ difficile"
            },
            "vi": {
              "text": "Lôi kéo em",
              "means": "Gây áp lực, tạo bất ngờ hoặc khiến khó rời đi"
            }
          }
        },
        {
          "id": "charge",
          "text": "Leaves you in charge",
          "means": "It shows an end or lets you choose",
          "translations": {
            "fr": {
              "text": "Te laisse maître",
              "means": "Ça montre une fin ou te laisse choisir"
            },
            "vi": {
              "text": "Để em làm chủ",
              "means": "Có điểm dừng hoặc để em chọn"
            }
          }
        }
      ],
      "items": [
        {
          "id": "q1",
          "answer": "pull",
          "hint": "What happens if you do nothing?",
          "text": "The next episode starts in 5… 4… 3…",
          "why": "Doing nothing means going on. That is the trick.",
          "translations": {
            "fr": {
              "text": "Le prochain épisode commence dans 5… 4… 3…",
              "why": "Ne rien faire, c’est continuer. Voilà le truc.",
              "hint": "Que se passe-t-il si tu ne fais rien ?"
            },
            "vi": {
              "text": "Tập tiếp theo bắt đầu sau 5… 4… 3…",
              "why": "Không làm gì nghĩa là xem tiếp. Đó là mánh.",
              "hint": "Nếu em không làm gì thì sao?"
            }
          }
        },
        {
          "id": "q2",
          "answer": "charge",
          "hint": "Who makes the decision?",
          "text": "The app asks at the start how long you want to stay",
          "why": "You set the plan before the feed begins.",
          "translations": {
            "fr": {
              "text": "L’appli demande au début combien de temps tu veux rester",
              "why": "Tu fixes le plan avant le fil.",
              "hint": "Qui décide ?"
            },
            "vi": {
              "text": "Ứng dụng hỏi ngay từ đầu em muốn ở lại bao lâu",
              "why": "Em đặt kế hoạch trước khi bảng tin bắt đầu.",
              "hint": "Ai quyết định?"
            }
          }
        },
        {
          "id": "q3",
          "answer": "pull",
          "hint": "Is it really urgent?",
          "text": "A red “99+” badge on things you never asked for",
          "why": "Red numbers look urgent when nothing is.",
          "translations": {
            "fr": {
              "text": "Une pastille « 99+ » pour des choses jamais demandées",
              "why": "Un nombre rouge paraît urgent alors que rien ne l’est.",
              "hint": "Est-ce vraiment urgent ?"
            },
            "vi": {
              "text": "Chấm đỏ “99+” cho những thứ em không hề yêu cầu",
              "why": "Con số màu đỏ trông khẩn cấp dù chẳng có gì gấp.",
              "hint": "Có thật sự gấp không?"
            }
          }
        },
        {
          "id": "q4",
          "answer": "pull",
          "hint": null,
          "text": "Hiding the cancel button behind six screens",
          "why": "Making it tiring to leave is called a dark pattern.",
          "translations": {
            "fr": {
              "text": "Cacher le bouton d’annulation derrière six écrans",
              "why": "Rendre le départ pénible s’appelle un « dark pattern »."
            },
            "vi": {
              "text": "Giấu nút hủy sau sáu màn hình",
              "why": "Làm cho việc rời đi thật mệt mỏi gọi là “dark pattern”."
            }
          }
        },
        {
          "id": "q5",
          "answer": "charge",
          "hint": null,
          "text": "Showing videos in date order, if you choose it",
          "why": "You can see where the new things end.",
          "translations": {
            "fr": {
              "text": "Afficher les vidéos par date, si tu le choisis",
              "why": "Tu vois où s’arrêtent les nouveautés."
            },
            "vi": {
              "text": "Hiện video theo ngày đăng nếu em chọn",
              "why": "Em thấy được nội dung mới hết ở đâu."
            }
          }
        },
        {
          "id": "q6",
          "answer": "pull",
          "hint": null,
          "text": "A loot box: sometimes great, usually nothing",
          "why": "Rewards you can’t predict keep people trying again.",
          "translations": {
            "fr": {
              "text": "Une boîte surprise : parfois géniale, souvent vide",
              "why": "Des récompenses imprévisibles poussent à réessayer."
            },
            "vi": {
              "text": "Hộp quà may rủi: lúc trúng lớn, thường chẳng có gì",
              "why": "Phần thưởng khó đoán khiến người ta thử mãi."
            }
          }
        },
        {
          "id": "q7",
          "answer": "charge",
          "hint": null,
          "text": "A study chatbot that says “That’s enough for today”",
          "why": "It puts your goal before your screen time.",
          "translations": {
            "fr": {
              "text": "Un chatbot d’étude qui dit « Ça suffit pour aujourd’hui »",
              "why": "Il fait passer ton but avant ton temps d’écran."
            },
            "vi": {
              "text": "Chatbot học tập nói “Hôm nay vậy là đủ rồi”",
              "why": "Nó đặt mục tiêu của em lên trên thời gian dùng máy."
            }
          }
        },
        {
          "id": "q8",
          "answer": "charge",
          "hint": null,
          "text": "Notifications switched off until you turn them on",
          "why": "Silence is the default, and you choose the exceptions.",
          "translations": {
            "fr": {
              "text": "Des notifications coupées tant que tu ne les actives pas",
              "why": "Le silence est la règle, tu choisis les exceptions."
            },
            "vi": {
              "text": "Thông báo tắt sẵn cho đến khi em bật",
              "why": "Mặc định là yên lặng, em chọn ngoại lệ."
            }
          }
        }
      ]
    }
  },
  {
    "slug": "the-design-brief",
    "level": "high_school",
    "unit": 8,
    "number": 9,
    "mode": "story",
    "minutes": 15,
    "worked_example": null,
    "title": "The design brief",
    "summary": "Lead a team building an AI for older people, and decide what to build and what to refuse.",
    "goal": "Plan an AI that solves a real need without harming people.",
    "task": "You lead a team. In each of the 5 scenes, choose what serves older people best and keeps them safe.",
    "hook": "Your team has €10,000 and six months to build an AI that helps older people who feel alone. What do you build first? Maybe not what you think.",
    "big_idea": "Good AI design starts with people, not with a model. Talk to the ones who will use it and the ones it could harm. Ask whether AI is needed at all, collect as little data as you can, test with different people, plan for failure, and decide who answers when it goes wrong. Saying “we won’t build that” is a design decision too.",
    "mission": "Interview one person you would like to help. Write a one-page brief: their need, your idea, one thing it must never do, and who it could harm.",
    "translations": {
      "fr": {
        "title": "Le cahier des charges",
        "summary": "Dirige une équipe qui crée une IA pour des personnes âgées : que construire, que refuser ?",
        "goal": "Concevoir une IA qui répond à un vrai besoin sans nuire aux gens.",
        "task": "Tu diriges une équipe. Dans chacune des 5 scènes, choisis ce qui sert le mieux les personnes âgées et les protège.",
        "hook": "Ton équipe a 10 000 € et six mois pour créer une IA contre la solitude des personnes âgées. Par quoi commencer ? Peut-être pas ce que tu crois.",
        "big_idea": "Une bonne IA commence par les gens, pas par un modèle. Parle à ceux qui l’utiliseront et à ceux qu’elle pourrait léser. Demande si l’IA est nécessaire, collecte le moins possible, teste avec des personnes variées, prévois les pannes et décide qui répond en cas de problème. Dire « on ne fera pas ça » est aussi un choix de conception.",
        "mission": "Interroge une personne que tu aimerais aider. Écris une page : son besoin, ton idée, ce que l’outil ne doit jamais faire, qui il pourrait léser."
      },
      "vi": {
        "title": "Bản thiết kế AI",
        "summary": "Dẫn dắt nhóm làm AI cho người cao tuổi, quyết định làm gì và từ chối gì.",
        "goal": "Lên kế hoạch cho AI giải quyết nhu cầu thật mà không gây hại.",
        "task": "Em dẫn dắt một nhóm. Ở mỗi cảnh trong 5 cảnh, chọn điều có lợi và an toàn nhất cho người lớn tuổi.",
        "hook": "Nhóm em có 10.000 € và sáu tháng để làm AI giúp người cao tuổi cô đơn. Làm gì trước? Có thể không như em nghĩ.",
        "big_idea": "Thiết kế AI tốt bắt đầu từ con người, không phải từ mô hình. Hãy nói chuyện với người sẽ dùng và người có thể bị hại. Hỏi xem có thật sự cần AI không, thu thập ít dữ liệu nhất có thể, thử với nhiều người khác nhau, chuẩn bị cho lúc hỏng và quyết định ai chịu trách nhiệm. Nói “chúng ta sẽ không làm điều đó” cũng là một quyết định thiết kế.",
        "mission": "Phỏng vấn một người em muốn giúp. Viết bản mô tả một trang: nhu cầu của họ, ý tưởng của em, một điều nó không bao giờ được làm và ai có thể bị hại."
      }
    },
    "activity": {
      "mode": "story",
      "scenes": [
        {
          "id": "week-one",
          "text": "Week 1. Your team is excited. What do you do first?",
          "translations": {
            "fr": {
              "text": "Semaine 1. Ton équipe est motivée. Que fais-tu d’abord ?"
            },
            "vi": {
              "text": "Tuần 1. Cả nhóm hào hứng. Em làm gì trước?"
            }
          },
          "choices": [
            {
              "id": "a",
              "good": false,
              "text": "Buy the best computer",
              "result": "€6,000 gone and no idea what it is for. Choose again.",
              "translations": {
                "fr": {
                  "text": "Acheter le meilleur ordinateur",
                  "result": "6 000 € dépensés sans savoir pour quoi. Choisis encore."
                },
                "vi": {
                  "text": "Mua máy tính xịn nhất",
                  "result": "Mất 6.000 € mà chưa biết để làm gì. Chọn lại nhé."
                }
              }
            },
            {
              "id": "b",
              "good": false,
              "text": "Build a friendly chatbot",
              "result": "You built an answer before you heard the question. Choose again.",
              "translations": {
                "fr": {
                  "text": "Créer un chatbot sympathique",
                  "result": "Tu as construit la réponse avant d’entendre la question. Choisis encore."
                },
                "vi": {
                  "text": "Làm chatbot thân thiện",
                  "result": "Em làm câu trả lời trước khi nghe câu hỏi. Chọn lại nhé."
                }
              }
            },
            {
              "id": "c",
              "good": true,
              "text": "Spend two days listening at a seniors’ club",
              "result": "Surprise: most don’t want a robot friend. They want help getting to the club.",
              "translations": {
                "fr": {
                  "text": "Passer deux jours à écouter dans un club de seniors",
                  "result": "Surprise : la plupart ne veulent pas d’un ami robot, mais d’aide pour venir au club."
                },
                "vi": {
                  "text": "Dành hai ngày lắng nghe ở câu lạc bộ người cao tuổi",
                  "result": "Bất ngờ: phần lớn không cần bạn rô-bốt. Họ cần giúp để đến được câu lạc bộ."
                }
              }
            }
          ]
        },
        {
          "id": "what-to-build",
          "text": "People want to find someone to share a ride with. What do you build?",
          "translations": {
            "fr": {
              "text": "Les gens veulent trouver avec qui partager un trajet. Que construis-tu ?"
            },
            "vi": {
              "text": "Mọi người muốn tìm người đi chung xe. Em làm gì?"
            }
          },
          "choices": [
            {
              "id": "a",
              "good": true,
              "text": "A simple ride-matching tool, with a phone number to call",
              "result": "It solves the real need, and people without a smartphone can use it.",
              "translations": {
                "fr": {
                  "text": "Un outil simple de covoiturage, avec un numéro à appeler",
                  "result": "Il répond au vrai besoin, même sans smartphone."
                },
                "vi": {
                  "text": "Công cụ ghép chuyến đơn giản, có số điện thoại để gọi",
                  "result": "Nó giải quyết nhu cầu thật, người không có điện thoại thông minh cũng dùng được."
                }
              }
            },
            {
              "id": "b",
              "good": false,
              "text": "An app that ranks who is the loneliest",
              "result": "It labels people and helps no one. Choose again.",
              "translations": {
                "fr": {
                  "text": "Une appli qui classe les plus seuls",
                  "result": "Elle étiquette sans aider. Choisis encore."
                },
                "vi": {
                  "text": "Ứng dụng xếp hạng ai cô đơn nhất",
                  "result": "Nó dán nhãn mà chẳng giúp ai. Chọn lại nhé."
                }
              }
            },
            {
              "id": "c",
              "good": false,
              "text": "A chatbot that talks all day, so nobody needs to go out",
              "result": "It could leave people more alone than before. Choose again.",
              "translations": {
                "fr": {
                  "text": "Un chatbot bavard, pour ne plus avoir à sortir",
                  "result": "Il pourrait isoler encore plus. Choisis encore."
                },
                "vi": {
                  "text": "Chatbot nói chuyện cả ngày để khỏi phải ra ngoài",
                  "result": "Nó có thể khiến người ta cô đơn hơn. Chọn lại nhé."
                }
              }
            }
          ]
        },
        {
          "id": "which-data",
          "text": "A teammate says, “Let’s record their health, money and family data. It may be useful one day.”",
          "translations": {
            "fr": {
              "text": "Un coéquipier dit : « Notons leur santé, leur argent et leur famille. Ça servira peut-être. »"
            },
            "vi": {
              "text": "Một bạn nói: “Lưu cả sức khỏe, tiền bạc và gia đình của họ đi. Biết đâu sau này cần.”"
            }
          },
          "choices": [
            {
              "id": "a",
              "good": false,
              "text": "Collect it secretly so nobody worries",
              "result": "Secret collection breaks trust, and in many places the law. Choose again.",
              "translations": {
                "fr": {
                  "text": "Collecter en secret pour n’inquiéter personne",
                  "result": "La collecte secrète brise la confiance et, souvent, la loi. Choisis encore."
                },
                "vi": {
                  "text": "Thu thập bí mật để khỏi ai lo",
                  "result": "Thu thập lén lút làm mất lòng tin và ở nhiều nơi là phạm luật. Chọn lại nhé."
                }
              }
            },
            {
              "id": "b",
              "good": true,
              "text": "Keep only area, times and a contact",
              "result": "Data you never collect can’t leak.",
              "translations": {
                "fr": {
                  "text": "Garder seulement le quartier, les horaires et un contact",
                  "result": "Une donnée jamais collectée ne peut pas fuiter."
                },
                "vi": {
                  "text": "Chỉ giữ khu vực, giờ và cách liên lạc",
                  "result": "Dữ liệu không thu thập thì không thể rò rỉ."
                }
              }
            },
            {
              "id": "c",
              "good": false,
              "text": "Collect it all: more data is better",
              "result": "Matching rides doesn’t need bank details. Choose again.",
              "translations": {
                "fr": {
                  "text": "Tout collecter : plus il y en a, mieux c’est",
                  "result": "Le covoiturage n’a pas besoin de données bancaires. Choisis encore."
                },
                "vi": {
                  "text": "Thu hết: càng nhiều càng tốt",
                  "result": "Ghép chuyến xe đâu cần thông tin tiền bạc. Chọn lại nhé."
                }
              }
            }
          ]
        },
        {
          "id": "the-test",
          "text": "The tool works perfectly for your team, all aged 17. Ready to launch?",
          "translations": {
            "fr": {
              "text": "L’outil marche parfaitement pour ton équipe, tous âgés de 17 ans. Prêts ?"
            },
            "vi": {
              "text": "Công cụ chạy hoàn hảo với nhóm em, đều 17 tuổi. Ra mắt được chưa?"
            }
          },
          "choices": [
            {
              "id": "a",
              "good": false,
              "text": "Ask the AI if it is ready",
              "result": "It can’t see who is left out. Choose again.",
              "translations": {
                "fr": {
                  "text": "Demander à l’IA si elle est prête",
                  "result": "Elle ne voit pas qui est oublié. Choisis encore."
                },
                "vi": {
                  "text": "Hỏi AI xem nó sẵn sàng chưa",
                  "result": "Nó không thấy ai bị bỏ quên. Chọn lại nhé."
                }
              }
            },
            {
              "id": "b",
              "good": false,
              "text": "Launch: it works",
              "result": "It works for you, but you aren’t the users. Choose again.",
              "translations": {
                "fr": {
                  "text": "Lancer : ça marche",
                  "result": "Ça marche pour toi, mais tu n’es pas l’utilisateur. Choisis encore."
                },
                "vi": {
                  "text": "Ra mắt: chạy tốt mà",
                  "result": "Chạy tốt với em, nhưng em không phải người dùng. Chọn lại nhé."
                }
              }
            },
            {
              "id": "c",
              "good": true,
              "text": "Test it with 12 older people first",
              "result": "Three can’t read the small text, and one has no mobile signal. You fix both.",
              "translations": {
                "fr": {
                  "text": "Le tester d’abord avec 12 personnes âgées",
                  "result": "Trois ne lisent pas les petits caractères, une n’a pas de réseau. Tu corriges les deux."
                },
                "vi": {
                  "text": "Thử với 12 người cao tuổi trước",
                  "result": "Ba người không đọc được chữ nhỏ, một người không có sóng di động. Em sửa cả hai."
                }
              }
            }
          ]
        },
        {
          "id": "it-fails",
          "text": "After launch, a wrong match leaves a man waiting in the rain. What does a responsible team do?",
          "translations": {
            "fr": {
              "text": "Après le lancement, une erreur laisse un homme attendre sous la pluie. Que fait une équipe responsable ?"
            },
            "vi": {
              "text": "Sau khi ra mắt, ghép nhầm khiến một ông đứng đợi dưới mưa. Nhóm có trách nhiệm sẽ làm gì?"
            }
          },
          "choices": [
            {
              "id": "a",
              "good": true,
              "text": "Apologise, find the cause, and add a person to call",
              "result": "People forgive a mistake when somebody answers for it.",
              "translations": {
                "fr": {
                  "text": "S’excuser, trouver la cause, prévoir quelqu’un à appeler",
                  "result": "On pardonne une erreur quand quelqu’un en répond."
                },
                "vi": {
                  "text": "Xin lỗi, tìm nguyên nhân và thêm người để gọi",
                  "result": "Người ta tha thứ lỗi lầm khi có người đứng ra chịu trách nhiệm."
                }
              }
            },
            {
              "id": "b",
              "good": false,
              "text": "Say “The algorithm did it”",
              "result": "Your team chose, built and launched it. Choose again.",
              "translations": {
                "fr": {
                  "text": "Dire « C’est l’algorithme »",
                  "result": "Ton équipe l’a choisi, construit et lancé. Choisis encore."
                },
                "vi": {
                  "text": "Nói “Do thuật toán”",
                  "result": "Nhóm em đã chọn, làm và ra mắt nó. Chọn lại nhé."
                }
              }
            },
            {
              "id": "c",
              "good": false,
              "text": "Hide it: it was only one person",
              "result": "The same fault will reach the next person. Choose again.",
              "translations": {
                "fr": {
                  "text": "Le cacher : une seule personne",
                  "result": "La même erreur touchera la personne suivante. Choisis encore."
                },
                "vi": {
                  "text": "Giấu đi: chỉ có một người thôi",
                  "result": "Lỗi đó rồi sẽ đến người kế tiếp. Chọn lại nhé."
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
        "question": "Your team wants to help lonely older people. What should shape the first version?",
        "why": "Listening often changes the whole idea. The newest model is useless if it solves a problem nobody has.",
        "translations": {
          "fr": {
            "question": "Ton équipe veut aider des personnes âgées seules. Que doit guider la première version ?",
            "why": "Écouter change souvent toute l’idée. Le modèle le plus récent est inutile s’il résout un problème que personne n’a."
          },
          "vi": {
            "question": "Nhóm em muốn giúp người cao tuổi cô đơn. Điều gì nên định hình phiên bản đầu?",
            "why": "Lắng nghe thường làm thay đổi cả ý tưởng. Mô hình mới nhất cũng vô ích nếu giải quyết vấn đề không ai gặp."
          }
        },
        "options": [
          {
            "id": "a",
            "correct": false,
            "text": "What is easiest to code",
            "translations": {
              "fr": {
                "text": "Le plus facile à coder"
              },
              "vi": {
                "text": "Thứ dễ lập trình nhất"
              }
            }
          },
          {
            "id": "b",
            "correct": true,
            "text": "What they say they need",
            "translations": {
              "fr": {
                "text": "Ce qu’elles disent vouloir"
              },
              "vi": {
                "text": "Điều họ nói họ cần"
              }
            }
          },
          {
            "id": "c",
            "correct": false,
            "text": "The newest AI model",
            "translations": {
              "fr": {
                "text": "Le modèle d’IA le plus récent"
              },
              "vi": {
                "text": "Mô hình AI mới nhất"
              }
            }
          }
        ]
      },
      "what_ifs": [
        {
          "id": "no-ai",
          "label": "What if a printed timetable solves the problem?",
          "question": "Is the project a failure?",
          "why": "The goal was to help people. Choosing a simpler tool is good design.",
          "translations": {
            "fr": {
              "label": "Et si un horaire imprimé règle le problème ?",
              "question": "Le projet est-il un échec ?",
              "why": "Le but était d’aider. Choisir un outil plus simple est du bon design."
            },
            "vi": {
              "label": "Nếu một tờ lịch trình in ra là giải quyết được?",
              "question": "Dự án có thất bại không?",
              "why": "Mục tiêu là giúp người. Chọn công cụ đơn giản hơn là thiết kế tốt."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "Yes, paper is old",
              "translations": {
                "fr": {
                  "text": "Oui, le papier est dépassé"
                },
                "vi": {
                  "text": "Có, giấy lỗi thời rồi"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "Yes, there is no AI",
              "translations": {
                "fr": {
                  "text": "Oui, il n’y a pas d’IA"
                },
                "vi": {
                  "text": "Có, vì không có AI"
                }
              }
            },
            {
              "id": "c",
              "correct": true,
              "text": "No, the need is met",
              "translations": {
                "fr": {
                  "text": "Non, le besoin est comblé"
                },
                "vi": {
                  "text": "Không, nhu cầu đã được đáp ứng"
                }
              }
            }
          ],
          "state": null
        },
        {
          "id": "advertiser",
          "label": "What if a company pays to see the users’ travel data?",
          "question": "What should guide your answer?",
          "why": "People gave that data to get a ride. A new use needs a new, free choice from them.",
          "translations": {
            "fr": {
              "label": "Et si une entreprise paie pour voir les trajets ?",
              "question": "Qu’est-ce qui doit guider ta réponse ?",
              "why": "Ces données ont été données pour un trajet. Un autre usage exige un nouveau choix libre."
            },
            "vi": {
              "label": "Nếu một công ty trả tiền để xem dữ liệu đi lại?",
              "question": "Điều gì nên dẫn dắt câu trả lời của em?",
              "why": "Họ đưa dữ liệu để được đi nhờ xe. Dùng vào việc khác cần họ tự do đồng ý lại."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": true,
              "text": "What the users agreed to",
              "translations": {
                "fr": {
                  "text": "Ce que les gens ont accepté"
                },
                "vi": {
                  "text": "Điều người dùng đã đồng ý"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "Whether anyone finds out",
              "translations": {
                "fr": {
                  "text": "Si quelqu’un l’apprend"
                },
                "vi": {
                  "text": "Có ai biết không"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "How much they pay",
              "translations": {
                "fr": {
                  "text": "Le montant proposé"
                },
                "vi": {
                  "text": "Họ trả bao nhiêu"
                }
              }
            }
          ],
          "state": null
        }
      ],
      "recall": [
        {
          "id": "start-with",
          "question": "Where does good AI design start?",
          "why": "Needs come first, and sometimes the answer isn’t AI.",
          "translations": {
            "fr": {
              "question": "Par quoi commence une bonne conception d’IA ?",
              "why": "Les besoins d’abord, et parfois la réponse n’est pas l’IA."
            },
            "vi": {
              "question": "Thiết kế AI tốt bắt đầu từ đâu?",
              "why": "Nhu cầu đi trước, và đôi khi câu trả lời không phải là AI."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "With an advert",
              "translations": {
                "fr": {
                  "text": "Par une publicité"
                },
                "vi": {
                  "text": "Từ quảng cáo"
                }
              }
            },
            {
              "id": "b",
              "correct": true,
              "text": "With the people it is for",
              "translations": {
                "fr": {
                  "text": "Par les gens concernés"
                },
                "vi": {
                  "text": "Từ những người sẽ dùng"
                }
              }
            },
            {
              "id": "c",
              "correct": false,
              "text": "With a model",
              "translations": {
                "fr": {
                  "text": "Par un modèle"
                },
                "vi": {
                  "text": "Từ một mô hình"
                }
              }
            }
          ]
        },
        {
          "id": "least-data",
          "question": "Why collect as little data as possible?",
          "why": "Less data means less harm if something goes wrong.",
          "translations": {
            "fr": {
              "question": "Pourquoi collecter le moins possible ?",
              "why": "Moins de données, moins de dégâts en cas de problème."
            },
            "vi": {
              "question": "Vì sao nên thu thập ít dữ liệu nhất có thể?",
              "why": "Ít dữ liệu hơn thì ít thiệt hại hơn khi có sự cố."
            }
          },
          "options": [
            {
              "id": "a",
              "correct": false,
              "text": "To save paper",
              "translations": {
                "fr": {
                  "text": "Pour économiser du papier"
                },
                "vi": {
                  "text": "Để tiết kiệm giấy"
                }
              }
            },
            {
              "id": "b",
              "correct": false,
              "text": "Data is always wrong",
              "translations": {
                "fr": {
                  "text": "Les données sont toujours fausses"
                },
                "vi": {
                  "text": "Dữ liệu luôn sai"
                }
              }
            },
            {
              "id": "c",
              "correct": true,
              "text": "It can’t leak or be misused",
              "translations": {
                "fr": {
                  "text": "Elles ne peuvent ni fuiter ni être détournées"
                },
                "vi": {
                  "text": "Không thể rò rỉ hay bị lạm dụng"
                }
              }
            }
          ]
        }
      ]
    },
    "practice": {
      "question": "Somebody proposes this AI. What should your team do?",
      "translations": {
        "fr": {
          "question": "On propose cette IA. Que doit faire ton équipe ?"
        },
        "vi": {
          "question": "Có người đề xuất AI này. Nhóm em nên làm gì?"
        }
      },
      "options": [
        {
          "id": "build",
          "text": "Build it",
          "means": "A real need, safe and ready for its users",
          "translations": {
            "fr": {
              "text": "Construire",
              "means": "Un vrai besoin, sans danger et adapté à ses utilisateurs"
            },
            "vi": {
              "text": "Làm",
              "means": "Nhu cầu thật, an toàn và phù hợp người dùng"
            }
          }
        },
        {
          "id": "change",
          "text": "Change it first",
          "means": "A good aim, with a problem you can fix",
          "translations": {
            "fr": {
              "text": "Modifier d’abord",
              "means": "Un bon but, avec un problème réparable"
            },
            "vi": {
              "text": "Sửa lại trước",
              "means": "Mục đích tốt nhưng có điểm cần sửa"
            }
          }
        },
        {
          "id": "refuse",
          "text": "Refuse it",
          "means": "It works by spying on or tricking people",
          "translations": {
            "fr": {
              "text": "Refuser",
              "means": "Elle repose sur l’espionnage ou la tromperie"
            },
            "vi": {
              "text": "Từ chối",
              "means": "Hoạt động bằng cách theo dõi hoặc lừa dối người khác"
            }
          }
        }
      ],
      "items": [
        {
          "id": "q1",
          "answer": "build",
          "hint": "Who asked for it, and who tested it?",
          "text": "An app that reads medicine labels aloud, tested with blind users",
          "why": "A clear need, and the users were part of it.",
          "translations": {
            "fr": {
              "text": "Une appli qui lit les étiquettes de médicaments, testée avec des personnes aveugles",
              "why": "Un vrai besoin, avec les personnes concernées.",
              "hint": "Qui l’a demandée et testée ?"
            },
            "vi": {
              "text": "Ứng dụng đọc nhãn thuốc, đã thử cùng người khiếm thị",
              "why": "Nhu cầu rõ ràng và người dùng đã cùng tham gia.",
              "hint": "Ai cần nó, và ai đã thử nó?"
            }
          }
        },
        {
          "id": "q2",
          "answer": "change",
          "hint": "Can a change fix the problem?",
          "text": "A homework helper that gives full answers",
          "why": "Good aim, wrong behaviour. Let it give hints.",
          "translations": {
            "fr": {
              "text": "Une aide aux devoirs qui donne les réponses complètes",
              "why": "Bon but, mauvais comportement. Fais-lui donner des indices.",
              "hint": "Une modification suffit-elle ?"
            },
            "vi": {
              "text": "Trợ lý bài tập đưa luôn đáp án",
              "why": "Mục đích tốt nhưng cách làm sai. Hãy để nó gợi ý.",
              "hint": "Sửa lại có giải quyết được không?"
            }
          }
        },
        {
          "id": "q3",
          "answer": "refuse",
          "hint": "Would people agree if they knew?",
          "text": "A tool that secretly reads classmates’ private messages to find bullies",
          "why": "Good goal, but spying on everybody does its own harm.",
          "translations": {
            "fr": {
              "text": "Un outil qui lit en secret les messages privés pour trouver les harceleurs",
              "why": "Bon but, mais espionner tout le monde fait aussi du mal.",
              "hint": "Les gens accepteraient-ils s’ils savaient ?"
            },
            "vi": {
              "text": "Công cụ lén đọc tin nhắn riêng của bạn học để tìm kẻ bắt nạt",
              "why": "Mục tiêu tốt nhưng theo dõi tất cả cũng gây hại.",
              "hint": "Nếu biết, mọi người có đồng ý không?"
            }
          }
        },
        {
          "id": "q4",
          "answer": "change",
          "hint": null,
          "text": "A plant doctor app that is 95% sure but never shows doubt",
          "why": "Show how sure it is, and say what to do when it isn’t.",
          "translations": {
            "fr": {
              "text": "Une appli de plantes sûre à 95 % qui ne montre jamais ses doutes",
              "why": "Affiche le degré de certitude et que faire en cas de doute."
            },
            "vi": {
              "text": "Ứng dụng khám cây chắc 95% nhưng không bao giờ nói mình có thể sai",
              "why": "Hãy hiện mức độ chắc chắn và nói phải làm gì khi không chắc."
            }
          }
        },
        {
          "id": "q5",
          "answer": "refuse",
          "hint": null,
          "text": "A chatbot that pretends to be a real human friend for children",
          "why": "It is built on a lie told to people who trust it.",
          "translations": {
            "fr": {
              "text": "Un chatbot qui se fait passer pour un vrai ami humain auprès d’enfants",
              "why": "Il repose sur un mensonge fait à des gens confiants."
            },
            "vi": {
              "text": "Chatbot giả làm bạn là người thật với trẻ em",
              "why": "Nó dựa trên lời nói dối với những người tin tưởng nó."
            }
          }
        },
        {
          "id": "q6",
          "answer": "build",
          "hint": null,
          "text": "A tool that warns farmers of frost, free and by text message",
          "why": "Useful, low in personal data and easy to reach.",
          "translations": {
            "fr": {
              "text": "Un outil qui alerte les agriculteurs du gel, gratuit et par SMS",
              "why": "Utile, peu de données et facile d’accès."
            },
            "vi": {
              "text": "Công cụ báo sương giá cho nông dân, miễn phí qua tin nhắn",
              "why": "Hữu ích, ít dữ liệu cá nhân và dễ tiếp cận."
            }
          }
        },
        {
          "id": "q7",
          "answer": "change",
          "hint": null,
          "text": "A school app that works only on the newest phones",
          "why": "It leaves out some families. Support older phones or a web page.",
          "translations": {
            "fr": {
              "text": "Une appli scolaire qui ne marche que sur les téléphones récents",
              "why": "Elle exclut des familles. Prévois d’anciens modèles ou une page web."
            },
            "vi": {
              "text": "Ứng dụng của trường chỉ chạy trên điện thoại đời mới",
              "why": "Nó bỏ quên một số gia đình. Hãy hỗ trợ máy cũ hoặc có trang web."
            }
          }
        },
        {
          "id": "q8",
          "answer": "refuse",
          "hint": null,
          "text": "A camera that scores pupils’ “attention” from their faces",
          "why": "Faces don’t show attention reliably, and constant watching does harm.",
          "translations": {
            "fr": {
              "text": "Une caméra qui note « l’attention » des élèves d’après leur visage",
              "why": "Le visage ne révèle pas l’attention de façon fiable, et la surveillance nuit."
            },
            "vi": {
              "text": "Máy quay chấm điểm “chú ý” của học sinh qua khuôn mặt",
              "why": "Khuôn mặt không cho biết chắc mức chú ý, và bị theo dõi liên tục gây hại."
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
