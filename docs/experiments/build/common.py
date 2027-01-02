"""Shared pieces of the experiment texts. Every text is a tuple (English, French, Vietnamese)."""


def tbsp(n):
    return f'{n} tablespoon{"" if n == "1" else "s"}', f'{n} cuillère{"" if n == "1" else "s"} à soupe', f'{n} thìa canh'


def tsp(n):
    return f'{n} teaspoon{"" if n in ("1", "½") else "s"}', f'{n} cuillère{"" if n in ("1", "½") else "s"} à café', f'{n} thìa cà phê'


def cups(n):
    return f'{n} clear cup{"" if n == "1" else "s"}', f'{n} verre{"" if n == "1" else "s"} transparent{"" if n == "1" else "s"}', f'{n} cốc trong'


def drops(n):
    return f'{n} drops', f'{n} gouttes', f'{n} giọt'


def ml(n):
    return (f'{n} ml',) * 3


def num(n):
    return (str(n),) * 3


# Safety notes used by several experiments.
SAFETY = {
    'adult': ('Do this experiment with an adult.', 'Fais cette expérience avec un adulte.', 'Làm thí nghiệm này cùng người lớn.'),
    'hot': ('Only an adult handles the hot water or the hot milk.', "Seul un adulte manipule l'eau ou le lait chaud.", 'Chỉ người lớn được cầm nước nóng hoặc sữa nóng.'),
    'no-drink': ("Don't drink or taste the mixture.", 'Ne bois pas et ne goûte pas le mélange.', 'Không uống hay nếm hỗn hợp.'),
    'no-eat': ("Don't eat what you used in the experiment.", "Ne mange pas ce qui a servi à l'expérience.", 'Không ăn những thứ đã dùng trong thí nghiệm.'),
    'eyes': ('Keep acids like vinegar and lemon juice away from your eyes. If they splash, rinse with water.', "Garde les acides comme le vinaigre et le jus de citron loin de tes yeux. En cas d'éclaboussure, rince à l'eau.", 'Giữ các axit như giấm và nước chanh xa mắt. Nếu bị bắn vào, rửa ngay bằng nước.'),
    'egg': ('Raw egg can carry germs: wash your hands with soap after touching it.', "L'œuf cru peut porter des microbes : lave-toi les mains au savon après l'avoir touché.", 'Trứng sống có thể có vi khuẩn: rửa tay bằng xà phòng sau khi chạm vào.'),
    'tray': ('Work on a tray: it may spill.', 'Travaille sur un plateau : ça peut déborder.', 'Làm trên khay vì hỗn hợp có thể tràn.'),
    'wipe': ('Wipe up spills at once: the floor gets slippery.', 'Essuie tout de suite ce qui coule : le sol devient glissant.', 'Lau ngay chỗ bị đổ vì sàn sẽ trơn.'),
    'powder': ("Don't breathe in the powder: pour it slowly, away from your face.", 'Ne respire pas la poudre : verse-la doucement, loin du visage.', 'Không hít bột: đổ từ từ, để xa mặt.'),
    'small': ('Keep small pieces away from children under 3: they can choke.', "Garde les petits objets loin des enfants de moins de 3 ans : risque d'étouffement.", 'Để vật nhỏ xa trẻ dưới 3 tuổi vì có thể gây hóc.'),
    'goggles': ('Wear safety goggles from start to finish.', 'Porte des lunettes de protection du début à la fin.', 'Đeo kính bảo hộ từ đầu đến cuối.'),
    'iodine': ("Iodine stains skin and clothes and must not be swallowed. Don't use it if you are allergic to iodine.", "L'iode tache la peau et les habits et ne doit pas être avalé. Ne l'utilise pas si tu y es allergique.", 'Iot làm ố da, quần áo và không được nuốt. Không dùng nếu em dị ứng với iot.'),
    'peroxide': ('Use only 3% hydrogen peroxide. Stronger ones burn the skin.', "N'utilise que de l'eau oxygénée à 3 %. Plus forte, elle brûle la peau.", 'Chỉ dùng oxy già 3%. Loại đậm đặc hơn gây bỏng da.'),
    'sink': ('Pour everything down the sink with plenty of water, then wash your hands.', "Vide tout dans l'évier avec beaucoup d'eau, puis lave-toi les mains.", 'Đổ hết vào bồn rửa với nhiều nước, rồi rửa tay.'),
    'sharp': ('Metal ends can be sharp: handle them slowly.', 'Les bouts de métal peuvent piquer : manipule-les doucement.', 'Đầu kim loại có thể sắc: cầm nhẹ tay.'),
}

# What the lab calls an item in a What if: English, French (bare, with its article), Vietnamese.
ITEMS = {
    'raw-egg': ('egg', 'œuf', 'un œuf', 'trứng'),
    'salt': ('salt', 'sel', 'du sel', 'muối'),
    'sugar': ('sugar', 'sucre', 'du sucre', 'đường'),
    'water': ('water', 'eau', "de l'eau", 'nước lọc'),
    'vinegar': ('vinegar', 'vinaigre', 'du vinaigre', 'giấm'),
    'lemon-juice': ('lemon juice', 'jus de citron', 'du jus de citron', 'nước chanh'),
    'baking-soda': ('baking soda', 'bicarbonate', 'du bicarbonate', 'baking soda'),
    'baking-soda-solution': ('baking soda solution', 'solution de bicarbonate', 'de la solution de bicarbonate', 'dung dịch baking soda'),
    'citric-acid': ('citric acid', 'acide citrique', "de l'acide citrique", 'axit citric'),
    'dish-soap': ('dish soap', 'liquide vaisselle', 'du liquide vaisselle', 'nước rửa chén'),
    'ground-pepper': ('pepper', 'poivre', 'du poivre', 'hạt tiêu'),
    'cornstarch': ('cornstarch', 'fécule de maïs', 'de la fécule de maïs', 'bột bắp'),
    'raisins': ('raisins', 'raisins', 'des raisins', 'nho khô'),
    'carbonated-water': ('fizzy water', 'eau gazeuse', "de l'eau gazeuse", 'nước có ga'),
    'balloon': ('balloon', 'ballon', 'un ballon', 'bóng bay'),
    'vegetable-oil': ('oil', 'huile', "de l'huile", 'dầu ăn'),
    'honey': ('honey', 'miel', 'du miel', 'mật ong'),
    'chalk': ('chalk', 'craie', 'de la craie', 'phấn'),
    'crushed-chalk': ('crushed chalk', 'craie broyée', 'de la craie broyée', 'phấn vụn'),
    'epsom-salt': ('Epsom salt', "sel d'Epsom", "du sel d'Epsom", 'muối Epsom'),
    'wooden-stick': ('wooden stick', 'bâtonnet', 'un bâtonnet', 'que gỗ'),
    'dry-yeast': ('yeast', 'levure', 'de la levure', 'men'),
    'iodine-solution': ('iodine', 'iode', "de l'iode", 'iot'),
    'vitamin-c': ('vitamin C', 'vitamine C', 'de la vitamine C', 'vitamin C'),
    'hydrogen-peroxide': ('hydrogen peroxide', 'eau oxygénée', "de l'eau oxygénée", 'oxy già'),
    'red-cabbage-juice': ('cabbage juice', 'jus de chou', 'du jus de chou', 'nước bắp cải tím'),
    'dilute-hydrochloric-acid': ('hydrochloric acid', 'acide chlorhydrique', "de l'acide chlorhydrique", 'axit clohiđric'),
}

# Answers used by several questions.
NOTHING = ('Nothing happens', 'Il ne se passe rien', 'Không có gì xảy ra')
SAME = ('The same as before', 'La même chose qu’avant', 'Y như lúc trước')
MORE = ('The same, only stronger', 'La même chose, en plus fort', 'Giống vậy nhưng mạnh hơn')
