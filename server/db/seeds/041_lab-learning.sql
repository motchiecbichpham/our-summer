-- The learning content of the 4 labs: the guess, the What ifs and the recall questions
-- (docs/specs/lab-learning-loop.md, "Content"). EN written from each experiment's phenomenon; FR and VI to review.
-- Safe to run twice: every statement sets the same values again.

update experiment set learning = $json${
  "prediction": {
    "id": "vinegar-in",
    "question": "What will happen when you pour in the vinegar?",
    "translations": {
      "fr": {"question": "Que va-t-il se passer quand tu verses le vinaigre ?"},
      "vi": {"question": "Điều gì sẽ xảy ra khi em đổ giấm vào?"}
    },
    "options": [
      {"id": "nothing", "text": "Nothing: it just gets wet", "correct": false,
       "translations": {"fr": {"text": "Rien : c'est juste mouillé"}, "vi": {"text": "Không có gì: chỉ bị ướt thôi"}}},
      {"id": "foam", "text": "Foam rises and pours out", "correct": true,
       "translations": {"fr": {"text": "De la mousse monte et déborde"}, "vi": {"text": "Bọt dâng lên và trào ra"}}},
      {"id": "hard", "text": "It turns hard like a stone", "correct": false,
       "translations": {"fr": {"text": "Ça devient dur comme une pierre"}, "vi": {"text": "Nó cứng lại như đá"}}}
    ]
  },
  "what_ifs": [
    {
      "id": "no-soap",
      "label": "What if there's no dish soap?",
      "question": "Without dish soap, what will you see?",
      "why": "The vinegar and the baking soda still make carbon dioxide gas, but nothing traps it, so the bubbles pop instead of building foam.",
      "translations": {
        "fr": {"label": "Et s'il n'y a pas de liquide vaisselle ?", "question": "Sans liquide vaisselle, que vas-tu voir ?",
               "why": "Le vinaigre et le bicarbonate font toujours du dioxyde de carbone, mais rien ne le retient : les bulles éclatent au lieu de former de la mousse."},
        "vi": {"label": "Nếu không có nước rửa chén thì sao?", "question": "Không có nước rửa chén, em sẽ thấy gì?",
               "why": "Giấm và baking soda vẫn tạo ra khí CO2, nhưng không có gì giữ khí lại, nên bọt khí vỡ ngay thay vì thành bọt dày."}
      },
      "remove": ["dish-soap"], "swap": [], "watch": {"item": "bottle-or-cup", "instance": null},
      "answer": {"effect": "bubbles", "colour_token": null},
      "options": [
        {"id": "same-foam", "text": "Lots of foam, as before", "correct": false,
         "translations": {"fr": {"text": "Beaucoup de mousse, comme avant"}, "vi": {"text": "Nhiều bọt như lúc trước"}}},
        {"id": "bubbles", "text": "Bubbles, but no foam rising out", "correct": true,
         "translations": {"fr": {"text": "Des bulles, mais pas de mousse qui monte"}, "vi": {"text": "Có bọt khí, nhưng không có bọt trào lên"}}},
        {"id": "nothing", "text": "Nothing at all", "correct": false,
         "translations": {"fr": {"text": "Rien du tout"}, "vi": {"text": "Không có gì cả"}}}
      ]
    },
    {
      "id": "salt",
      "label": "What if you use salt instead of baking soda?",
      "question": "With salt instead of baking soda, what will happen?",
      "why": "Salt isn't a base: it doesn't react with the vinegar, so no gas is made and nothing bubbles.",
      "translations": {
        "fr": {"label": "Et si tu mets du sel au lieu du bicarbonate ?", "question": "Avec du sel au lieu du bicarbonate, que va-t-il se passer ?",
               "why": "Le sel n'est pas une base : il ne réagit pas avec le vinaigre, donc aucun gaz ne se forme et rien ne fait de bulles."},
        "vi": {"label": "Nếu dùng muối thay cho baking soda thì sao?", "question": "Dùng muối thay cho baking soda, điều gì sẽ xảy ra?",
               "why": "Muối không phải là bazơ: nó không phản ứng với giấm, nên không có khí nào được tạo ra và không có bọt."}
      },
      "remove": [], "swap": [{"from": "baking-soda", "to": "salt"}], "watch": {"item": "bottle-or-cup", "instance": null},
      "answer": {"effect": "none", "colour_token": null},
      "options": [
        {"id": "same-foam", "text": "The same foam", "correct": false,
         "translations": {"fr": {"text": "La même mousse"}, "vi": {"text": "Bọt y như cũ"}}},
        {"id": "more-foam", "text": "Even more foam", "correct": false,
         "translations": {"fr": {"text": "Encore plus de mousse"}, "vi": {"text": "Còn nhiều bọt hơn"}}},
        {"id": "nothing", "text": "Nothing happens", "correct": true,
         "translations": {"fr": {"text": "Il ne se passe rien"}, "vi": {"text": "Không có gì xảy ra"}}}
      ]
    }
  ],
  "recall": [
    {
      "id": "which-gas",
      "question": "Which gas makes the bubbles?",
      "why": "Vinegar (an acid) reacts with baking soda (a base) and gives off carbon dioxide, CO2.",
      "translations": {
        "fr": {"question": "Quel gaz fait les bulles ?", "why": "Le vinaigre (un acide) réagit avec le bicarbonate (une base) et libère du dioxyde de carbone, le CO2."},
        "vi": {"question": "Khí nào tạo ra bọt?", "why": "Giấm (một axit) phản ứng với baking soda (một bazơ) và giải phóng khí cacbonic, CO2."}
      },
      "options": [
        {"id": "oxygen", "text": "Oxygen", "correct": false, "translations": {"fr": {"text": "L'oxygène"}, "vi": {"text": "Khí oxy"}}},
        {"id": "carbon-dioxide", "text": "Carbon dioxide", "correct": true, "translations": {"fr": {"text": "Le dioxyde de carbone"}, "vi": {"text": "Khí cacbonic (CO2)"}}},
        {"id": "steam", "text": "Steam", "correct": false, "translations": {"fr": {"text": "La vapeur d'eau"}, "vi": {"text": "Hơi nước"}}}
      ]
    },
    {
      "id": "soap-job",
      "question": "What does the dish soap do?",
      "why": "The soap makes a thin skin around each bubble, so the gas stays trapped and the foam rises.",
      "translations": {
        "fr": {"question": "À quoi sert le liquide vaisselle ?", "why": "Le savon forme une fine peau autour de chaque bulle : le gaz reste piégé et la mousse monte."},
        "vi": {"question": "Nước rửa chén có tác dụng gì?", "why": "Xà phòng tạo một lớp màng mỏng quanh mỗi bọt khí, nên khí bị giữ lại và bọt dâng lên."}
      },
      "options": [
        {"id": "colour", "text": "It gives the colour", "correct": false, "translations": {"fr": {"text": "Il donne la couleur"}, "vi": {"text": "Nó tạo màu"}}},
        {"id": "traps-gas", "text": "It traps the gas in foam", "correct": true, "translations": {"fr": {"text": "Il retient le gaz dans la mousse"}, "vi": {"text": "Nó giữ khí lại thành bọt"}}},
        {"id": "heat", "text": "It makes the mix hot", "correct": false, "translations": {"fr": {"text": "Il rend le mélange chaud"}, "vi": {"text": "Nó làm hỗn hợp nóng lên"}}}
      ]
    }
  ]
}$json$::jsonb
where slug = 'mini-volcano';

update experiment set learning = $json${
  "prediction": {
    "id": "cup-four",
    "question": "What colour will the purple juice turn in cup 4, with baking soda?",
    "translations": {
      "fr": {"question": "De quelle couleur va devenir le jus violet dans le verre 4, avec le bicarbonate ?"},
      "vi": {"question": "Nước bắp cải tím trong cốc 4, khi gặp baking soda, sẽ chuyển sang màu gì?"}
    },
    "options": [
      {"id": "pink", "text": "Pink", "correct": false, "translations": {"fr": {"text": "Rose"}, "vi": {"text": "Hồng"}}},
      {"id": "green", "text": "Green", "correct": true, "translations": {"fr": {"text": "Vert"}, "vi": {"text": "Xanh lá"}}},
      {"id": "purple", "text": "It stays purple", "correct": false, "translations": {"fr": {"text": "Il reste violet"}, "vi": {"text": "Vẫn tím như cũ"}}}
    ]
  },
  "what_ifs": [
    {
      "id": "vinegar-in-cup-four",
      "label": "What if cup 4 gets vinegar instead of baking soda?",
      "question": "With vinegar in cup 4, what colour will it turn?",
      "why": "Vinegar is an acid, as in cup 2, so the pigment turns pink, not green.",
      "translations": {
        "fr": {"label": "Et si le verre 4 reçoit du vinaigre au lieu du bicarbonate ?", "question": "Avec du vinaigre dans le verre 4, de quelle couleur va-t-il devenir ?",
               "why": "Le vinaigre est un acide, comme dans le verre 2 : le pigment devient rose, pas vert."},
        "vi": {"label": "Nếu cốc 4 được cho giấm thay cho baking soda thì sao?", "question": "Có giấm trong cốc 4, nước sẽ chuyển màu gì?",
               "why": "Giấm là axit, giống ở cốc 2, nên sắc tố chuyển hồng chứ không xanh lá."}
      },
      "remove": [], "swap": [{"from": "baking-soda", "to": "vinegar"}], "watch": {"item": "bottle-or-cup", "instance": 4},
      "answer": {"effect": "colour", "colour_token": "--color-3d-acid"},
      "options": [
        {"id": "green", "text": "Green, as before", "correct": false, "translations": {"fr": {"text": "Vert, comme avant"}, "vi": {"text": "Xanh lá như lúc trước"}}},
        {"id": "pink", "text": "Pink", "correct": true, "translations": {"fr": {"text": "Rose"}, "vi": {"text": "Hồng"}}},
        {"id": "purple", "text": "It stays purple", "correct": false, "translations": {"fr": {"text": "Il reste violet"}, "vi": {"text": "Vẫn tím như cũ"}}}
      ]
    },
    {
      "id": "water-in-cup-four",
      "label": "What if cup 4 gets water instead of baking soda?",
      "question": "With water in cup 4, what colour will it be?",
      "why": "Water is neutral, neither an acid nor a base, so the pigment keeps its own purple.",
      "translations": {
        "fr": {"label": "Et si le verre 4 reçoit de l'eau au lieu du bicarbonate ?", "question": "Avec de l'eau dans le verre 4, de quelle couleur sera-t-il ?",
               "why": "L'eau est neutre, ni acide ni base : le pigment garde son violet."},
        "vi": {"label": "Nếu cốc 4 được cho nước lọc thay cho baking soda thì sao?", "question": "Có nước lọc trong cốc 4, nước sẽ có màu gì?",
               "why": "Nước lọc trung tính, không phải axit cũng không phải bazơ, nên sắc tố vẫn giữ màu tím."}
      },
      "remove": [], "swap": [{"from": "baking-soda", "to": "water"}], "watch": {"item": "bottle-or-cup", "instance": 4},
      "answer": {"effect": "none", "colour_token": null},
      "options": [
        {"id": "green", "text": "Green", "correct": false, "translations": {"fr": {"text": "Vert"}, "vi": {"text": "Xanh lá"}}},
        {"id": "pink", "text": "Pink", "correct": false, "translations": {"fr": {"text": "Rose"}, "vi": {"text": "Hồng"}}},
        {"id": "purple", "text": "Still purple", "correct": true, "translations": {"fr": {"text": "Toujours violet"}, "vi": {"text": "Vẫn màu tím"}}}
      ]
    }
  ],
  "recall": [
    {
      "id": "what-changes-colour",
      "question": "What makes the cabbage juice change colour?",
      "why": "Red cabbage holds a pigment, anthocyanin, whose colour depends on how acid or basic the liquid is (its pH).",
      "translations": {
        "fr": {"question": "Qu'est-ce qui fait changer de couleur le jus de chou ?", "why": "Le chou rouge contient un pigment, l'anthocyane, dont la couleur dépend de l'acidité du liquide (son pH)."},
        "vi": {"question": "Điều gì làm nước bắp cải đổi màu?", "why": "Bắp cải tím có sắc tố anthocyanin, màu của nó phụ thuộc vào độ axit hay bazơ của chất lỏng (độ pH)."}
      },
      "options": [
        {"id": "pigment", "text": "A pigment that changes with the pH", "correct": true, "translations": {"fr": {"text": "Un pigment qui change selon le pH"}, "vi": {"text": "Một sắc tố đổi màu theo độ pH"}}},
        {"id": "heat", "text": "The warmth of the cup", "correct": false, "translations": {"fr": {"text": "La chaleur du verre"}, "vi": {"text": "Độ ấm của cốc"}}},
        {"id": "sugar", "text": "Sugar in the juice", "correct": false, "translations": {"fr": {"text": "Le sucre du jus"}, "vi": {"text": "Đường trong nước ép"}}}
      ]
    },
    {
      "id": "pink-means",
      "question": "The juice turns pink. The liquid in the cup is…",
      "why": "Acids like vinegar and lemon juice turn it pink; bases like baking soda turn it green.",
      "translations": {
        "fr": {"question": "Le jus devient rose. Le liquide du verre est…", "why": "Les acides comme le vinaigre et le jus de citron le rendent rose ; les bases comme le bicarbonate le rendent vert."},
        "vi": {"question": "Nước bắp cải chuyển hồng. Chất lỏng trong cốc là…", "why": "Axit như giấm và nước chanh làm nó chuyển hồng; bazơ như baking soda làm nó chuyển xanh lá."}
      },
      "options": [
        {"id": "acid", "text": "An acid", "correct": true, "translations": {"fr": {"text": "Un acide"}, "vi": {"text": "Một axit"}}},
        {"id": "base", "text": "A base", "correct": false, "translations": {"fr": {"text": "Une base"}, "vi": {"text": "Một bazơ"}}},
        {"id": "water", "text": "Plain water", "correct": false, "translations": {"fr": {"text": "De l'eau toute simple"}, "vi": {"text": "Nước lọc"}}}
      ]
    }
  ]
}$json$::jsonb
where slug = 'red-cabbage-indicator';

update experiment set learning = $json${
  "prediction": {
    "id": "yeast-in",
    "question": "What will happen when the yeast goes in?",
    "translations": {
      "fr": {"question": "Que va-t-il se passer quand la levure entre dans la bouteille ?"},
      "vi": {"question": "Điều gì sẽ xảy ra khi cho men vào chai?"}
    },
    "options": [
      {"id": "foam", "text": "A thick column of foam pours out", "correct": true,
       "translations": {"fr": {"text": "Une épaisse colonne de mousse sort"}, "vi": {"text": "Một cột bọt dày trào ra"}}},
      {"id": "cold", "text": "The bottle turns icy cold", "correct": false,
       "translations": {"fr": {"text": "La bouteille devient glacée"}, "vi": {"text": "Chai trở nên lạnh buốt"}}},
      {"id": "nothing", "text": "Nothing: yeast only works in bread", "correct": false,
       "translations": {"fr": {"text": "Rien : la levure ne sert que pour le pain"}, "vi": {"text": "Không có gì: men chỉ dùng làm bánh mì"}}}
    ]
  },
  "what_ifs": [
    {
      "id": "no-soap",
      "label": "What if there's no dish soap?",
      "question": "Without dish soap, what will you see?",
      "why": "The yeast still splits the peroxide into oxygen fast, but with no soap to trap it the gas escapes as bubbles.",
      "translations": {
        "fr": {"label": "Et s'il n'y a pas de liquide vaisselle ?", "question": "Sans liquide vaisselle, que vas-tu voir ?",
               "why": "La levure décompose toujours vite l'eau oxygénée en oxygène, mais sans savon pour le retenir, le gaz s'échappe en bulles."},
        "vi": {"label": "Nếu không có nước rửa chén thì sao?", "question": "Không có nước rửa chén, em sẽ thấy gì?",
               "why": "Men vẫn phân hủy nhanh oxy già thành khí oxy, nhưng không có xà phòng giữ lại nên khí thoát ra thành bọt khí."}
      },
      "remove": ["dish-soap"], "swap": [], "watch": {"item": "bottle-or-cup", "instance": null},
      "answer": {"effect": "bubbles", "colour_token": null},
      "options": [
        {"id": "same-foam", "text": "The same tall foam", "correct": false, "translations": {"fr": {"text": "La même grande mousse"}, "vi": {"text": "Cột bọt cao y như cũ"}}},
        {"id": "bubbles", "text": "Bubbles, but no tall foam", "correct": true, "translations": {"fr": {"text": "Des bulles, mais pas de grande mousse"}, "vi": {"text": "Có bọt khí, nhưng không có cột bọt cao"}}},
        {"id": "nothing", "text": "Nothing at all", "correct": false, "translations": {"fr": {"text": "Rien du tout"}, "vi": {"text": "Không có gì cả"}}}
      ]
    },
    {
      "id": "no-yeast",
      "label": "What if there's no yeast?",
      "question": "Without yeast, what will happen?",
      "why": "Without the yeast, the catalyst, the peroxide breaks down far too slowly for you to see anything.",
      "translations": {
        "fr": {"label": "Et s'il n'y a pas de levure ?", "question": "Sans levure, que va-t-il se passer ?",
               "why": "Sans la levure, le catalyseur, l'eau oxygénée se décompose bien trop lentement pour qu'on voie quelque chose."},
        "vi": {"label": "Nếu không có men thì sao?", "question": "Không có men, điều gì sẽ xảy ra?",
               "why": "Không có men, tức là chất xúc tác, oxy già phân hủy quá chậm nên em không thấy gì cả."}
      },
      "remove": ["dry-yeast"], "swap": [], "watch": {"item": "bottle-or-cup", "instance": null},
      "answer": {"effect": "none", "colour_token": null},
      "options": [
        {"id": "foam", "text": "Foam, just a bit slower", "correct": false, "translations": {"fr": {"text": "De la mousse, juste un peu plus lente"}, "vi": {"text": "Vẫn có bọt, chỉ chậm hơn chút"}}},
        {"id": "nothing", "text": "Nothing you can see", "correct": true, "translations": {"fr": {"text": "Rien qu'on puisse voir"}, "vi": {"text": "Không thấy gì cả"}}},
        {"id": "bigger", "text": "An even bigger column", "correct": false, "translations": {"fr": {"text": "Une colonne encore plus grande"}, "vi": {"text": "Cột bọt còn to hơn"}}}
      ]
    }
  ],
  "recall": [
    {
      "id": "yeast-job",
      "question": "What does the yeast do?",
      "why": "Yeast is a catalyst: it makes the peroxide break down into water and oxygen very fast, without being used up.",
      "translations": {
        "fr": {"question": "À quoi sert la levure ?", "why": "La levure est un catalyseur : elle fait se décomposer l'eau oxygénée en eau et en oxygène très vite, sans être consommée."},
        "vi": {"question": "Men có tác dụng gì?", "why": "Men là chất xúc tác: nó làm oxy già phân hủy thành nước và khí oxy rất nhanh mà không bị tiêu hao."}
      },
      "options": [
        {"id": "catalyst", "text": "It speeds up the reaction", "correct": true, "translations": {"fr": {"text": "Elle accélère la réaction"}, "vi": {"text": "Nó làm phản ứng nhanh hơn"}}},
        {"id": "colour", "text": "It gives the colour", "correct": false, "translations": {"fr": {"text": "Elle donne la couleur"}, "vi": {"text": "Nó tạo màu"}}},
        {"id": "cools", "text": "It cools the bottle", "correct": false, "translations": {"fr": {"text": "Elle refroidit la bouteille"}, "vi": {"text": "Nó làm mát chai"}}}
      ]
    },
    {
      "id": "which-gas",
      "question": "Which gas fills the foam?",
      "why": "Hydrogen peroxide breaks down into water and oxygen, and the soap traps the oxygen in the foam.",
      "translations": {
        "fr": {"question": "Quel gaz remplit la mousse ?", "why": "L'eau oxygénée se décompose en eau et en oxygène, et le savon retient l'oxygène dans la mousse."},
        "vi": {"question": "Khí nào nằm trong bọt?", "why": "Oxy già phân hủy thành nước và khí oxy, và xà phòng giữ khí oxy lại trong bọt."}
      },
      "options": [
        {"id": "oxygen", "text": "Oxygen", "correct": true, "translations": {"fr": {"text": "L'oxygène"}, "vi": {"text": "Khí oxy"}}},
        {"id": "carbon-dioxide", "text": "Carbon dioxide", "correct": false, "translations": {"fr": {"text": "Le dioxyde de carbone"}, "vi": {"text": "Khí cacbonic (CO2)"}}},
        {"id": "nitrogen", "text": "Nitrogen", "correct": false, "translations": {"fr": {"text": "L'azote"}, "vi": {"text": "Khí nitơ"}}}
      ]
    }
  ]
}$json$::jsonb
where slug = 'elephant-toothpaste';

update experiment set learning = $json${
  "prediction": {
    "id": "swab-touch",
    "question": "What will happen when the soapy swab touches the milk?",
    "translations": {
      "fr": {"question": "Que va-t-il se passer quand le coton-tige savonneux touche le lait ?"},
      "vi": {"question": "Điều gì sẽ xảy ra khi tăm bông dính xà phòng chạm vào sữa?"}
    },
    "options": [
      {"id": "swirl", "text": "The colours rush away and swirl", "correct": true,
       "translations": {"fr": {"text": "Les couleurs s'écartent et tourbillonnent"}, "vi": {"text": "Các màu chạy ra xa và xoáy tròn"}}},
      {"id": "sink", "text": "The colours sink and disappear", "correct": false,
       "translations": {"fr": {"text": "Les couleurs coulent et disparaissent"}, "vi": {"text": "Các màu chìm xuống và biến mất"}}},
      {"id": "solid", "text": "The milk turns solid", "correct": false,
       "translations": {"fr": {"text": "Le lait devient solide"}, "vi": {"text": "Sữa đông cứng lại"}}}
    ]
  },
  "what_ifs": [
    {
      "id": "no-soap",
      "label": "What if there's no dish soap?",
      "question": "Touching the milk with a plain swab, what will you see?",
      "why": "Nothing breaks the milk's surface skin, so the colours stay where they are.",
      "translations": {
        "fr": {"label": "Et s'il n'y a pas de liquide vaisselle ?", "question": "En touchant le lait avec un coton-tige sans savon, que vas-tu voir ?",
               "why": "Rien ne casse la peau de la surface du lait, donc les couleurs restent où elles sont."},
        "vi": {"label": "Nếu không có nước rửa chén thì sao?", "question": "Chạm vào sữa bằng tăm bông không có xà phòng, em sẽ thấy gì?",
               "why": "Không có gì phá vỡ lớp da trên mặt sữa, nên các màu vẫn nằm yên tại chỗ."}
      },
      "remove": ["dish-soap"], "swap": [], "watch": {"item": "shallow-plate", "instance": null},
      "answer": {"effect": "none", "colour_token": null},
      "options": [
        {"id": "swirl", "text": "The same swirl", "correct": false, "translations": {"fr": {"text": "Le même tourbillon"}, "vi": {"text": "Xoáy màu y như cũ"}}},
        {"id": "still", "text": "The colours stay still", "correct": true, "translations": {"fr": {"text": "Les couleurs ne bougent pas"}, "vi": {"text": "Các màu nằm yên"}}},
        {"id": "mix", "text": "The colours mix into brown", "correct": false, "translations": {"fr": {"text": "Les couleurs se mélangent en marron"}, "vi": {"text": "Các màu trộn thành màu nâu"}}}
      ]
    },
    {
      "id": "no-colour",
      "label": "What if there's no food colouring?",
      "question": "With soap but no colours, what will you see?",
      "why": "The soap still pulls the surface apart, but with no colours on top there is nothing to show you the milk moving.",
      "translations": {
        "fr": {"label": "Et s'il n'y a pas de colorant ?", "question": "Avec du savon mais sans couleurs, que vas-tu voir ?",
               "why": "Le savon écarte toujours la surface, mais sans couleurs dessus, rien ne te montre que le lait bouge."},
        "vi": {"label": "Nếu không có phẩm màu thì sao?", "question": "Có xà phòng nhưng không có màu, em sẽ thấy gì?",
               "why": "Xà phòng vẫn kéo mặt sữa ra, nhưng không có màu ở trên nên chẳng có gì cho em thấy sữa đang chuyển động."}
      },
      "remove": ["food-colouring"], "swap": [], "watch": {"item": "shallow-plate", "instance": null},
      "answer": {"effect": "none", "colour_token": null},
      "options": [
        {"id": "rainbow", "text": "A rainbow swirl", "correct": false, "translations": {"fr": {"text": "Un tourbillon arc-en-ciel"}, "vi": {"text": "Một vòng xoáy cầu vồng"}}},
        {"id": "nothing-seen", "text": "Nothing seems to move", "correct": true, "translations": {"fr": {"text": "Rien ne semble bouger"}, "vi": {"text": "Có vẻ như không có gì chuyển động"}}},
        {"id": "blue", "text": "The milk turns blue", "correct": false, "translations": {"fr": {"text": "Le lait devient bleu"}, "vi": {"text": "Sữa chuyển màu xanh"}}}
      ]
    }
  ],
  "recall": [
    {
      "id": "soap-breaks",
      "question": "What does the soap break?",
      "why": "The milk's surface is stretched like a thin skin (surface tension). The soap breaks it where it touches, and the surface pulls away.",
      "translations": {
        "fr": {"question": "Qu'est-ce que le savon casse ?", "why": "La surface du lait est tendue comme une fine peau (la tension superficielle). Le savon la casse là où il touche, et la surface s'écarte."},
        "vi": {"question": "Xà phòng phá vỡ cái gì?", "why": "Mặt sữa căng như một lớp da mỏng (sức căng bề mặt). Xà phòng phá vỡ nó ở chỗ chạm vào, và mặt sữa kéo ra xa."}
      },
      "options": [
        {"id": "surface-skin", "text": "The milk's surface skin", "correct": true, "translations": {"fr": {"text": "La peau de la surface du lait"}, "vi": {"text": "Lớp da trên mặt sữa"}}},
        {"id": "drops", "text": "The colour drops", "correct": false, "translations": {"fr": {"text": "Les gouttes de couleur"}, "vi": {"text": "Các giọt màu"}}},
        {"id": "plate", "text": "The plate", "correct": false, "translations": {"fr": {"text": "L'assiette"}, "vi": {"text": "Cái đĩa"}}}
      ]
    },
    {
      "id": "keeps-moving",
      "question": "Why do the colours keep moving for a long time?",
      "why": "The soap also grabs the fat in the milk, and that keeps the colours moving.",
      "translations": {
        "fr": {"question": "Pourquoi les couleurs continuent-elles de bouger longtemps ?", "why": "Le savon attrape aussi la matière grasse du lait, et c'est ce qui fait bouger les couleurs."},
        "vi": {"question": "Vì sao các màu cứ chuyển động mãi?", "why": "Xà phòng còn bám vào chất béo trong sữa, và điều đó làm các màu tiếp tục chuyển động."}
      },
      "options": [
        {"id": "fat", "text": "The soap grabs the milk's fat", "correct": true, "translations": {"fr": {"text": "Le savon attrape le gras du lait"}, "vi": {"text": "Xà phòng bám vào chất béo của sữa"}}},
        {"id": "warm", "text": "The milk is warm", "correct": false, "translations": {"fr": {"text": "Le lait est chaud"}, "vi": {"text": "Sữa còn ấm"}}},
        {"id": "shaking", "text": "The plate is shaking", "correct": false, "translations": {"fr": {"text": "L'assiette tremble"}, "vi": {"text": "Cái đĩa đang rung"}}}
      ]
    }
  ]
}$json$::jsonb
where slug = 'rainbow-milk';
