"""The materials the 30 experiments add: name, kind, and what each is on the lab bench (None: not used there).
lab = (roles, {form, unit, measure, capacity, colour_token, hub_device}, description)."""

POWDER = {'form': 'powder', 'unit': 'tbsp', 'measure': 'tablespoon'}
LIQUID = {'form': 'liquid', 'unit': 'splash'}
DROPS = {'form': 'liquid', 'unit': 'drop'}
PIECE = {'form': 'solid', 'unit': 'piece'}
SUB, CON = ['substance'], ['container']


def colour(name):
    return {'colour_token': f'--color-3d-{name}'}


MATERIALS = {
    'raw-egg': (('Raw egg', 'Œuf cru', 'Trứng sống'), 'ingredient', (SUB, PIECE, (
        'A raw egg. Its shell is calcium carbonate, which acids dissolve.', "Un œuf cru. Sa coquille est en carbonate de calcium, que les acides dissolvent.", 'Trứng sống. Vỏ trứng là canxi cacbonat, bị axit hòa tan.'))),
    'ground-pepper': (('Ground pepper', 'Poivre moulu', 'Hạt tiêu xay'), 'ingredient', (SUB, {'form': 'powder', 'unit': 'tsp'}, (
        "Dry specks that stay on top of the water. They show how the surface moves.", "Des grains secs qui restent sur l'eau. Ils montrent comment la surface bouge.", 'Hạt khô nổi trên mặt nước, cho thấy mặt nước chuyển động thế nào.'))),
    'cornstarch': (('Cornstarch', 'Fécule de maïs', 'Bột bắp'), 'ingredient', (SUB, POWDER, (
        "A fine white starch. Its grains don't dissolve in cold water, and iodine turns it blue-black.", "Un amidon blanc et fin. Ses grains ne se dissolvent pas dans l'eau froide, et l'iode le colore en bleu-noir.", 'Tinh bột trắng, mịn. Hạt bột không tan trong nước lạnh, và gặp iot thì chuyển xanh đen.'))),
    'carbonated-water': (('Fizzy water', 'Eau gazeuse', 'Nước có ga'), 'ingredient', (SUB, LIQUID, (
        'Water with carbon dioxide dissolved in it. The gas leaves as bubbles.', "De l'eau avec du dioxyde de carbone dissous. Le gaz s'en va en bulles.", 'Nước có hòa tan khí CO₂. Khí thoát ra thành bọt.'))),
    'raisins': (('Raisins', 'Raisins secs', 'Nho khô'), 'ingredient', (SUB, PIECE, (
        'Dried grapes with wrinkled skin. Bubbles cling to the wrinkles.', "Des raisins à la peau ridée. Les bulles s'accrochent aux plis.", 'Nho khô vỏ nhăn. Bọt khí bám vào các nếp nhăn.'))),
    'balloon': (('Balloon', 'Ballon de baudruche', 'Bóng bay'), 'equipment', (SUB, PIECE, (
        'Stretched over the mouth of the bottle, it catches the gas.', 'Tendu sur le goulot de la bouteille, il attrape le gaz.', 'Khi bịt vào miệng chai, bóng bay giữ khí lại.'))),
    'vegetable-oil': (('Vegetable oil', 'Huile végétale', 'Dầu ăn'), 'ingredient', (SUB, {**LIQUID, **colour('amber')}, (
        "Lighter than water, and the two don't mix.", "Plus légère que l'eau, et les deux ne se mélangent pas.", 'Nhẹ hơn nước và không tan vào nước.'))),
    'honey': (('Honey', 'Miel', 'Mật ong'), 'ingredient', (SUB, {**LIQUID, **colour('gold')}, (
        'Very thick and heavy: almost all sugar, with little water.', "Très épais et lourd : presque que du sucre, avec peu d'eau.", 'Rất đặc và nặng: gần như toàn đường, rất ít nước.'))),
    'chalk': (('Chalk', 'Craie', 'Phấn'), 'ingredient', (SUB, PIECE, (
        'A stick of calcium carbonate chalk. Acids make it fizz.', 'Un bâton de craie en carbonate de calcium. Les acides la font pétiller.', 'Viên phấn canxi cacbonat. Gặp axit thì sủi bọt.'))),
    'crushed-chalk': (('Crushed chalk', 'Craie broyée', 'Phấn vụn'), 'ingredient', (SUB, POWDER, (
        'The same chalk, crushed: much more surface for the acid to touch.', "La même craie, broyée : bien plus de surface au contact de l'acide.", 'Cùng loại phấn nhưng nghiền vụn: axit chạm được nhiều bề mặt hơn.'))),
    'citric-acid': (('Citric acid', 'Acide citrique', 'Axit citric'), 'ingredient', (SUB, POWDER, (
        'The sour powder found in lemons. It only acts as an acid once it is wet.', "La poudre acide des citrons. Elle n'agit comme acide qu'une fois mouillée.", 'Bột chua có trong quả chanh. Chỉ khi ướt nó mới thể hiện tính axit.'))),
    'epsom-salt': (('Epsom salt', "Sel d'Epsom", 'Muối Epsom'), 'ingredient', (SUB, POWDER, (
        'Magnesium sulfate. It grows needle crystals as its solution cools.', 'Du sulfate de magnésium. Il forme des cristaux en aiguilles en refroidissant.', 'Magie sunfat. Khi dung dịch nguội, nó mọc thành tinh thể hình kim.'))),
    'sugar': (('Sugar', 'Sucre', 'Đường'), 'ingredient', (SUB, POWDER, (
        'Dissolves very well, most of all in hot water.', "Se dissout très bien, surtout dans l'eau chaude.", 'Tan rất tốt, nhất là trong nước nóng.'))),
    'wooden-stick': (('Wooden stick', 'Bâtonnet en bois', 'Que gỗ'), 'equipment', (SUB, PIECE, (
        'Dipped in sugar, it gives the crystals a place to start.', 'Trempé dans le sucre, il offre aux cristaux un point de départ.', 'Nhúng qua đường, que gỗ là chỗ để tinh thể bắt đầu bám.'))),
    'strainer': (('Strainer', 'Passoire', 'Rây lọc'), 'equipment', None),
    'turmeric': (('Turmeric', 'Curcuma', 'Bột nghệ'), 'ingredient', (SUB, {'form': 'powder', 'unit': 'tsp', **colour('glow')}, (
        'A yellow spice. A base turns it red-brown.', 'Une épice jaune. Une base la rend brun-rouge.', 'Gia vị màu vàng. Gặp bazơ thì chuyển nâu đỏ.'))),
    'baking-soda-solution': (('Baking soda solution', 'Solution de bicarbonate', 'Dung dịch baking soda'), 'ingredient', (SUB, DROPS, (
        '1 tablespoon of baking soda in 200 ml of water: a mild base, added drop by drop.', "1 cuillère à soupe de bicarbonate dans 200 ml d'eau : une base douce, goutte à goutte.", '1 thìa canh baking soda trong 200 ml nước: bazơ nhẹ, nhỏ từng giọt.'))),
    'white-paper': (('White paper', 'Papier blanc', 'Giấy trắng'), 'equipment', (CON, {'capacity': 12}, (
        'A sheet that soaks up a little liquid.', 'Une feuille qui absorbe un peu de liquide.', 'Tờ giấy thấm được một ít chất lỏng.'))),
    'clothes-iron': (('Clothes iron', 'Fer à repasser', 'Bàn là'), 'equipment', None),
    'coffee-filter': (('Coffee filter', 'Filtre à café', 'Giấy lọc cà phê'), 'equipment', (CON, {'capacity': 14}, (
        'Water creeps through the paper and carries the ink with it.', "L'eau avance dans le papier et emporte l'encre.", 'Nước thấm dần qua giấy và kéo mực đi theo.'))),
    'washable-marker': (('Washable black marker', 'Feutre noir lavable', 'Bút dạ đen rửa được'), 'equipment', (SUB, {**PIECE, **colour('lens')}, (
        'Water-based ink. Each one added is a dot near the middle of the paper.', "Encre à l'eau. Chaque ajout est un point près du centre du papier.", 'Mực gốc nước. Mỗi lần thêm là một chấm gần giữa tờ giấy.'))),
    'copper-wire': (('Copper wire', 'Fil de cuivre', 'Dây đồng'), 'equipment', (SUB, PIECE, (
        'A piece of bare copper, gone dull and brown in the air.', "Un morceau de cuivre nu, terni et bruni à l'air.", 'Một đoạn đồng trần đã xỉn nâu trong không khí.'))),
    'thermometer': (('Thermometer', 'Thermomètre', 'Nhiệt kế'), 'equipment', (SUB, PIECE, (
        'Stand it in the cup to read the temperature.', 'Place-le dans le verre pour lire la température.', 'Cắm vào cốc để đọc nhiệt độ.'))),
    'ice-cubes': (('Ice cubes', 'Glaçons', 'Đá viên'), 'ingredient', (SUB, PIECE, (
        'Frozen water. It melts at 0 °C, or colder if there is salt.', "De l'eau gelée. Elle fond à 0 °C, ou plus bas avec du sel.", 'Nước đóng băng. Tan ở 0 °C, hoặc thấp hơn nếu có muối.'))),
    'iodine-solution': (('Iodine solution', "Solution d'iode", 'Dung dịch iot'), 'ingredient', (SUB, DROPS, (
        'Brown antiseptic iodine from a pharmacy. Starch turns it blue-black.', "L'iode brun des pharmacies. L'amidon le rend bleu-noir.", 'Cồn iot hoặc povidone-iodine màu nâu ở hiệu thuốc. Gặp tinh bột thì chuyển xanh đen.'))),
    'dropper': (('Dropper', 'Compte-gouttes', 'Ống nhỏ giọt'), 'equipment', None),
    'dilute-hydrochloric-acid': (('Dilute hydrochloric acid', 'Acide chlorhydrique dilué', 'Axit clohiđric loãng'), 'ingredient', (SUB, LIQUID, (
        'A strong acid, made weak with lots of water. Goggles on.', "Un acide fort, dilué dans beaucoup d'eau. Mets tes lunettes.", 'Axit mạnh đã pha loãng với nhiều nước. Nhớ đeo kính.'))),
    'lemon': (('Lemon', 'Citron', 'Quả chanh vàng'), 'ingredient', None),
    'zinc-nail': (('Zinc-coated nail', 'Clou zingué', 'Đinh mạ kẽm'), 'equipment', None),
    'multimeter': (('Multimeter', 'Multimètre', 'Đồng hồ đo điện'), 'equipment', None),
    'steel-wool': (('Steel wool', "Laine d'acier", 'Bùi nhùi thép'), 'equipment', (SUB, PIECE, (
        'Very fine threads of iron, with no soap in them.', 'Des fils de fer très fins, sans savon.', 'Các sợi sắt rất mảnh, loại không có xà phòng.'))),
    'battery-9v': (('9 V battery', 'Pile 9 V', 'Pin 9 V'), 'equipment', None),
    'pencil-electrodes': (('Pencil electrodes', 'Électrodes en crayon', 'Điện cực bút chì'), 'equipment', (SUB, PIECE, (
        'Two pencil leads already wired to the 9 V battery. Only the tips go in the water.', "Deux mines déjà reliées à la pile 9 V. Seules les pointes vont dans l'eau.", 'Hai ruột bút chì đã nối sẵn với pin 9 V. Chỉ nhúng phần đầu vào nước.'))),
    'kitchen-scale': (('Kitchen scale', 'Balance de cuisine', 'Cân nhà bếp'), 'equipment', None),
    'naked-egg': (('Shell-less egg', 'Œuf sans coquille', 'Trứng không vỏ'), 'ingredient', (SUB, PIECE, (
        'A raw egg whose shell was dissolved in vinegar. Its skin lets water through.', "Un œuf cru dont la coquille s'est dissoute dans le vinaigre. Sa peau laisse passer l'eau.", 'Trứng sống đã tan hết vỏ trong giấm. Lớp màng cho nước đi qua.'))),
    'vitamin-c': (('Vitamin C tablet', 'Comprimé de vitamine C', 'Viên vitamin C'), 'ingredient', (SUB, PIECE, (
        'Ascorbic acid, crushed. It turns brown iodine colourless.', "De l'acide ascorbique, écrasé. Il décolore l'iode brun.", 'Axit ascorbic đã nghiền. Nó làm iot nâu mất màu.'))),
}
