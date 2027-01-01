"""The questions a child answers on each exercise page, by slug, in EN, FR and VI. Each follows the exercise's own task and
answer. `choice`: the right options by position, then (prompt, *options) per language, in the same order in each language.
`text`: (prompt, *accepted answers) per language, the best one first; case, accents, articles and hyphens don't count
(client/src/lib/exerciseQuiz.ts). `match`: one choice question per row, all with the same options."""


def choice(correct, en, fr, vi):
    correct = [correct] if isinstance(correct, int) else list(correct)
    fields = lambda t: {'prompt': t[0], 'options': list(t[1:])}  # noqa: E731
    return {'type': 'choice', **fields(en), 'correct': correct, 'translations': {'fr': fields(fr), 'vi': fields(vi)}}


def text(en, fr, vi):
    fields = lambda t: {'prompt': t[0], 'accept': list(t[1:])}  # noqa: E731
    return {'type': 'text', **fields(en), 'translations': {'fr': fields(fr), 'vi': fields(vi)}}


def match(options, *rows):
    en, fr, vi = options
    return [choice(right, (e, *en), (f, *fr), (v, *vi)) for right, e, f, v in rows]


TRUE_FALSE = (('True', 'False'), ('Vrai', 'Faux'), ('Đúng', 'Sai'))

QUESTIONS = {
    'who-says-moo': match(
        (('Woof', 'Croak', 'Moo'), ('Ouaf', 'Coâ', 'Meuh'), ('Gâu gâu', 'Ộp ộp', 'Ụm bò')),
        (2, 'What does the cow say?', 'Que dit la vache ?', 'Con bò kêu thế nào?'),
        (0, 'What does the dog say?', 'Que dit le chien ?', 'Con chó kêu thế nào?'),
        (1, 'What does the frog say?', 'Que dit la grenouille ?', 'Con ếch kêu thế nào?')),
    'who-has-stripes': [choice(1,
        ('Who has black and white stripes?', 'The dog', 'The zebra', 'The frog'),
        ('Qui a des rayures noires et blanches ?', 'Le chien', 'Le zèbre', 'La grenouille'),
        ('Con nào có sọc đen trắng?', 'Chó', 'Ngựa vằn', 'Ếch'))],
    'move-like-an-animal': match(
        (('The dog', 'The frog', 'The zebra'), ('Le chien', 'La grenouille', 'Le zèbre'), ('Chó', 'Ếch', 'Ngựa vằn')),
        (1, 'Which animal hops?', 'Quel animal saute ?', 'Con nào nhảy?'),
        (2, 'Which animal gallops?', 'Quel animal galope ?', 'Con nào phi nước đại?')),
    'small-bigger-biggest': match(
        (('The cow', 'The frog', 'The dog'), ('La vache', 'La grenouille', 'Le chien'), ('Bò', 'Ếch', 'Chó')),
        (1, 'Which one is the smallest?', 'Lequel est le plus petit ?', 'Con nào nhỏ nhất?'),
        (2, 'Which one is in the middle?', 'Lequel est au milieu ?', 'Con nào ở giữa?'),
        (0, 'Which one is the biggest?', 'Lequel est le plus grand ?', 'Con nào lớn nhất?')),
    'where-can-plants-grow': [choice((0, 1, 2, 3),
        ('Where can plants grow?', 'On a mountain', 'In a dry place', 'In a pond', 'Under the sea'),
        ('Où les plantes peuvent-elles pousser ?', 'Sur une montagne', 'Dans un endroit sec', 'Dans une mare', 'Sous la mer'),
        ('Cây có thể mọc ở đâu?', 'Trên núi', 'Ở nơi khô hạn', 'Trong ao', 'Dưới biển'))],
    'grow-like-a-plant': [
        choice(1, ('Where does a plant come up from?', 'The clouds', 'The soil'),
               ("D'où sort une plante ?", 'Des nuages', 'De la terre'),
               ('Cây mọc lên từ đâu?', 'Từ mây', 'Từ đất')),
        choice(0, ('What does a plant grow toward?', 'The light', 'The dark'),
               ('Vers quoi pousse une plante ?', 'Vers la lumière', "Vers l'obscurité"),
               ('Cây vươn về phía nào?', 'Phía có ánh sáng', 'Phía tối'))],
    'what-does-a-plant-need': [choice((0, 2),
        ('What does the plant need?', 'Sunlight', 'A sock', 'Water', 'A spoon'),
        ('De quoi la plante a-t-elle besoin ?', 'De la lumière du soleil', "D'une chaussette", "D'eau", "D'une cuillère"),
        ('Cây cần gì?', 'Ánh nắng', 'Chiếc tất', 'Nước', 'Cái thìa'))],
    'plant-hunt': [choice(2,
        ('You find a plant. What can you do?', 'Taste it', 'Pick it', 'Look at it'),
        ('Tu trouves une plante. Que peux-tu faire ?', 'La goûter', 'La cueillir', 'La regarder'),
        ('Em tìm thấy một cái cây. Em được làm gì?', 'Nếm thử', 'Hái', 'Ngắm nhìn'))],
    'count-the-legs': [choice(1,
        ('How many legs does an ant have?', '4', '6', '8'),
        ('Combien de pattes a une fourmi ?', '4', '6', '8'),
        ('Con kiến có mấy chân?', '4', '6', '8'))],
    'who-can-glow': [choice(1,
        ('Who can make its own light?', 'The bee', 'The firefly', 'The butterfly'),
        ('Qui fabrique sa propre lumière ?', "L'abeille", 'La luciole', 'Le papillon'),
        ('Con nào tự phát sáng?', 'Ong', 'Đom đóm', 'Bướm'))],
    'who-am-i': [text(
        ('Who am I? Write my name.', 'crab spider'),
        ('Qui suis-je ? Écris mon nom.', 'araignée-crabe'),
        ('Tôi là ai? Viết tên của tôi.', 'nhện cua', 'con nhện cua'))],
    'match-the-hiding-place': match(
        (('A flower', 'Green leaves', 'Fallen leaves', 'A tree trunk'),
         ('Une fleur', 'Des feuilles vertes', 'Des feuilles mortes', "Un tronc d'arbre"),
         ('Bông hoa', 'Lá xanh', 'Lá rụng', 'Thân cây')),
        (3, 'Where does the bark gecko hide?', 'Où se cache le gecko des écorces ?', 'Tắc kè vỏ cây nấp ở đâu?'),
        (2, 'Where does the moth hide?', 'Où se cache le papillon de nuit ?', 'Bướm đêm nấp ở đâu?'),
        (1, 'Where does the grasshopper hide?', 'Où se cache la sauterelle ?', 'Châu chấu nấp ở đâu?'),
        (0, 'Where does the crab spider hide?', "Où se cache l'araignée-crabe ?", 'Nhện cua nấp ở đâu?')),
    'hide-your-moth': [
        choice(0, ('Your moth hides on a brown wooden door. Which colour hides it best?', 'Brown', 'Yellow', 'Pink'),
               ('Ton papillon se cache sur une porte en bois marron. Quelle couleur le cache le mieux ?', 'Marron', 'Jaune', 'Rose'),
               ('Con bướm của em nấp trên cánh cửa gỗ màu nâu. Màu nào giấu nó tốt nhất?', 'Nâu', 'Vàng', 'Hồng')),
        choice(2, ('What is hiding by looking like the background called?', 'Migration', 'Sleeping', 'Camouflage'),
               ('Comment appelle-t-on le fait de se cacher en ressemblant au fond ?', 'La migration', 'Le sommeil', 'Le camouflage'),
               ('Giống màu với nền để ẩn mình gọi là gì?', 'Di cư', 'Ngủ', 'Ngụy trang'))],
    'true-or-false': match(TRUE_FALSE,
        (0, 'A nightjar can sit still for a long time.', 'Un engoulevent peut rester longtemps sans bouger.', 'Chim cú muỗi có thể đậu yên rất lâu.'),
        (1, 'A crab spider catches food in a web.', 'Une araignée-crabe attrape sa nourriture dans une toile.', 'Nhện cua bắt mồi bằng mạng nhện.'),
        (0, 'A grasshopper can look like a leaf.', 'Une sauterelle peut ressembler à une feuille.', 'Châu chấu có thể trông giống chiếc lá.')),
    'insect-or-not': [
        choice((0, 2, 3), ('Which ones are insects?', 'Honey bee', 'Crab spider', 'Butterfly', 'Praying mantis', 'Two-tailed spider'),
               ('Lesquels sont des insectes ?', 'Abeille', 'Araignée-crabe', 'Papillon', 'Mante religieuse', 'Araignée à deux queues'),
               ('Con nào là côn trùng?', 'Ong mật', 'Nhện cua', 'Bướm', 'Bọ ngựa', 'Nhện hai đuôi')),
        text(('How many legs does a spider have?', '8', 'eight', 'eight legs', '8 legs'),
             ('Combien de pattes a une araignée ?', '8', 'huit', 'huit pattes', '8 pattes'),
             ('Nhện có mấy chân?', '8', 'tám', 'tám chân', '8 chân'))],
    'seed-detective': [
        choice(1, ('What shape do the seeds often make in the cut apple?', 'A square', 'A star', 'A line'),
               ('Quelle forme les pépins font-ils souvent dans la pomme coupée ?', 'Un carré', 'Une étoile', 'Une ligne'),
               ('Trong quả táo cắt ngang, các hạt thường xếp thành hình gì?', 'Hình vuông', 'Hình ngôi sao', 'Đường thẳng')),
        choice(1, ('Can you eat the apple seeds?', 'Yes', 'No'), ('Peux-tu manger les pépins ?', 'Oui', 'Non'),
               ('Em có ăn hạt táo được không?', 'Có', 'Không'))],
    'from-seed-to-food': match(
        (('Peanut butter', 'Chocolate', 'Coffee drink'), ('Beurre de cacahuète', 'Chocolat', 'Café à boire'), ('Bơ lạc', 'Sô-cô-la', 'Cà phê để uống')),
        (1, 'What comes from cacao seeds?', 'Que fait-on avec les graines de cacao ?', 'Hạt ca cao làm ra gì?'),
        (2, 'What comes from coffee seeds?', 'Que fait-on avec les graines de café ?', 'Hạt cà phê làm ra gì?'),
        (0, 'What comes from peanuts?', 'Que fait-on avec les cacahuètes ?', 'Hạt lạc làm ra gì?')),
    'where-do-peanuts-grow': [choice(1,
        ('Where do peanuts grow?', 'High in a tree', 'Under the ground', 'In water'),
        ('Où poussent les cacahuètes ?', "En haut d'un arbre", 'Sous la terre', "Dans l'eau"),
        ('Củ lạc mọc ở đâu?', 'Trên cây cao', 'Dưới lòng đất', 'Trong nước'))],
    'how-do-seeds-travel': match(
        (('Floats on water', 'Blows in the wind', 'Sticks to fur', 'Is eaten by a bird'),
         ("Flotte sur l'eau", "S'envole avec le vent", "S'accroche aux poils", 'Est mangée par un oiseau'),
         ('Nổi trên nước', 'Bay theo gió', 'Bám vào lông thú', 'Được chim ăn')),
        (2, 'How does a spiky burr travel?', 'Comment voyage la bardane piquante ?', 'Quả ké có gai đi bằng cách nào?'),
        (1, 'How does a dandelion seed travel?', 'Comment voyage la graine de pissenlit ?', 'Hạt bồ công anh đi bằng cách nào?'),
        (0, 'How does a coconut travel?', 'Comment voyage la noix de coco ?', 'Quả dừa đi bằng cách nào?'),
        (3, 'How does a berry seed travel?', 'Comment voyage la graine de baie ?', 'Hạt quả mọng đi bằng cách nào?')),
    'watch-a-bean-wake-up': [text(
        ('Which part of the plant usually comes out of the bean first?', 'root', 'roots'),
        ('Quelle partie de la plante sort en général du haricot en premier ?', 'racine', 'racines'),
        ('Phần nào của cây thường mọc ra từ hạt đậu trước tiên?', 'rễ', 'rễ cây', 'rễ mầm', 'cái rễ'))],
    'recycled-garden': [choice(1,
        ('Why do you make holes in the bottom?', 'To let insects in', 'To let extra water out', 'To make it look nice'),
        ('Pourquoi fait-on des trous dans le fond ?', 'Pour laisser entrer les insectes', "Pour laisser sortir l'eau en trop", 'Pour faire joli'),
        ('Vì sao cần đục lỗ ở đáy?', 'Để côn trùng chui vào', 'Để nước thừa chảy ra', 'Để cho đẹp'))],
    'butterfly-life-cycle': [
        text(('The egg hatches. What comes out?', 'caterpillar', 'larva'),
             ("L'œuf éclot. Qu'est-ce qui en sort ?", 'chenille', 'larve'),
             ('Trứng nở ra con gì?', 'sâu bướm', 'sâu', 'con sâu', 'con sâu bướm', 'ấu trùng')),
        choice(2, ('What does the caterpillar turn into next?', 'An egg', 'An adult butterfly', 'A pupa (chrysalis)'),
               ('En quoi la chenille se transforme-t-elle ensuite ?', 'En œuf', 'En papillon adulte', 'En nymphe (chrysalide)'),
               ('Tiếp theo, sâu bướm biến thành gì?', 'Trứng', 'Bướm trưởng thành', 'Nhộng')),
        choice(1, ('What comes last?', 'The egg', 'The adult butterfly', 'The caterpillar'),
               ("Qu'est-ce qui vient en dernier ?", "L'œuf", 'Le papillon adulte', 'La chenille'),
               ('Giai đoạn cuối cùng là gì?', 'Trứng', 'Bướm trưởng thành', 'Sâu bướm'))],
    'butterfly-rest-stop': [
        choice(0, ('What can butterflies feed on here?', 'The soft fruit', 'The paint', 'The plate'),
               ("De quoi les papillons peuvent-ils se nourrir ici ?", 'Des fruits mous', 'De la peinture', "De l'assiette"),
               ('Ở đây bướm có thể hút gì?', 'Trái cây mềm', 'Sơn', 'Chiếc đĩa')),
        choice(1, ('What do you do after touching the old fruit?', 'Nothing', 'Wash your hands'),
               ('Que fais-tu après avoir touché les vieux fruits ?', 'Rien', 'Je me lave les mains'),
               ('Em làm gì sau khi chạm vào trái cây cũ?', 'Không làm gì', 'Rửa tay'))],
    'tasty-feet': [choice(2,
        ('What does she find out by tasting a leaf with her feet?', 'If the leaf is pretty', 'If it will rain', 'If the leaf is the right food for her caterpillars'),
        ("Que découvre-t-elle en goûtant une feuille avec ses pattes ?", 'Si la feuille est jolie', "S'il va pleuvoir", 'Si la feuille est la bonne nourriture pour ses chenilles'),
        ('Bướm mẹ biết được gì khi nếm lá bằng chân?', 'Lá có đẹp không', 'Trời có mưa không', 'Lá có phải thức ăn phù hợp cho sâu con không'))],
    'a-long-journey': [
        choice((0, 2), ('Why might butterflies travel far?', 'To find food', 'To go to school', 'To escape bad weather'),
               ('Pourquoi des papillons partent-ils loin ?', 'Pour trouver de la nourriture', "Pour aller à l'école", 'Pour fuir le mauvais temps'),
               ('Vì sao bướm bay đi xa?', 'Để tìm thức ăn', 'Để đi học', 'Để tránh thời tiết xấu')),
        text(('What is this long journey called?', 'migration', 'migrating'),
             ("Comment s'appelle ce long voyage ?", 'migration'),
             ('Chuyến đi dài này gọi là gì?', 'di cư', 'sự di cư'))],
    'living-or-non-living': [choice((0, 2, 4),
        ('Which ones are living?', 'Dry bean seed', 'River', 'Mushroom', 'Car', 'Cat', 'Rock'),
        ('Lesquels sont vivants ?', 'Graine de haricot sèche', 'Rivière', 'Champignon', 'Voiture', 'Chat', 'Rocher'),
        ('Đâu là vật sống?', 'Hạt đậu khô', 'Dòng sông', 'Nấm', 'Ô tô', 'Mèo', 'Hòn đá'))],
    'seven-signs-of-life': match(
        (('Growing', 'Feeding', 'Reproducing', 'Sensing'), ('Grandir', 'Se nourrir', 'Se reproduire', 'Percevoir'), ('Lớn lên', 'Ăn', 'Sinh sản', 'Cảm nhận')),
        (0, 'A puppy gets bigger.', 'Un chiot devient plus grand.', 'Chó con lớn dần.'),
        (2, 'A hen lays eggs that hatch.', 'Une poule pond des œufs qui éclosent.', 'Gà mái đẻ trứng rồi trứng nở.'),
        (3, 'A plant bends toward a window.', 'Une plante se penche vers une fenêtre.', 'Cây nghiêng về phía cửa sổ.'),
        (1, 'A cow eats grass.', "Une vache mange de l'herbe.", 'Bò ăn cỏ.')),
    'is-a-car-alive': [
        choice(1, ('Is a car alive?', 'Yes', 'No'), ('Une voiture est-elle vivante ?', 'Oui', 'Non'), ('Ô tô có phải là vật sống không?', 'Có', 'Không')),
        choice((0, 2), ('Which two reasons show it?', 'It cannot grow', 'It cannot move', 'It cannot reproduce', 'It uses fuel'),
               ('Quelles sont les deux raisons ?', 'Elle ne peut pas grandir', 'Elle ne peut pas bouger', 'Elle ne peut pas se reproduire', 'Elle utilise du carburant'),
               ('Hai lý do nào cho thấy điều đó?', 'Nó không thể lớn lên', 'Nó không thể chuyển động', 'Nó không thể sinh sản', 'Nó dùng nhiên liệu'))],
    'plant-parts-at-work': match(
        (('Make food', 'Take in water', 'Make seeds', 'Hold the plant up and carry water'),
         ('Fabriquer la nourriture', "Absorber l'eau", 'Produire les graines', "Soutenir la plante et transporter l'eau"),
         ('Tạo thức ăn', 'Hút nước', 'Tạo hạt', 'Nâng đỡ cây và vận chuyển nước')),
        (1, 'What do the roots do?', 'Que font les racines ?', 'Rễ làm gì?'),
        (3, 'What does the stem do?', 'Que fait la tige ?', 'Thân làm gì?'),
        (0, 'What do the leaves do?', 'Que font les feuilles ?', 'Lá làm gì?'),
        (2, 'What does the flower do?', 'Que fait la fleur ?', 'Hoa làm gì?')),
    'what-does-a-seed-need': [
        choice((0, 2), ('Which cups should sprout?', 'Cup A', 'Cup B', 'Cup C'), ('Quels gobelets devraient germer ?', 'Gobelet A', 'Gobelet B', 'Gobelet C'),
               ('Hạt trong cốc nào sẽ nảy mầm?', 'Cốc A', 'Cốc B', 'Cốc C')),
        text(('Most beans need water, air and warmth to sprout. What do they not need until later?', 'light', 'sunlight', 'sun'),
             ("La plupart des haricots ont besoin d'eau, d'air et de chaleur pour germer. De quoi n'ont-ils besoin que plus tard ?", 'lumière', 'lumière du soleil', 'soleil'),
             ('Hầu hết hạt đậu cần nước, không khí và hơi ấm để nảy mầm. Thứ gì sau này chúng mới cần?', 'ánh sáng', 'ánh nắng', 'nắng', 'ánh sáng mặt trời'))],
    'home-sweet-habitat': match(
        (('Rocky shore', 'Forest', 'Desert', 'Pond'), ('Côte rocheuse', 'Forêt', 'Désert', 'Mare'), ('Bờ biển đá', 'Rừng', 'Sa mạc', 'Ao')),
        (2, 'Where does the cactus live?', 'Où vit le cactus ?', 'Xương rồng sống ở đâu?'),
        (3, 'Where does the frog live?', 'Où vit la grenouille ?', 'Ếch sống ở đâu?'),
        (0, 'Where does the crab live?', 'Où vit le crabe ?', 'Cua sống ở đâu?'),
        (1, 'Where does the monkey live?', 'Où vit le singe ?', 'Khỉ sống ở đâu?')),
    'build-an-animal-shelter': [choice(1,
        ('Which nest is usually stronger?', 'Pieces laid side by side', 'Woven, overlapping pieces'),
        ('Quel nid est en général le plus solide ?', 'Des morceaux posés côte à côte', 'Des morceaux tressés qui se chevauchent'),
        ('Chiếc tổ nào thường chắc hơn?', 'Các mảnh đặt cạnh nhau', 'Các mảnh đan và chồng lên nhau'))],
    'backbone-or-no-backbone': [
        choice((0, 2, 4), ('Which ones have a backbone?', 'Frog', 'Snail', 'Pigeon', 'Beetle', 'Goldfish', 'Earthworm'),
               ('Lesquels ont une colonne vertébrale ?', 'Grenouille', 'Escargot', 'Pigeon', 'Scarabée', 'Poisson rouge', 'Ver de terre'),
               ('Con nào có xương sống?', 'Ếch', 'Ốc sên', 'Bồ câu', 'Bọ cánh cứng', 'Cá vàng', 'Giun đất')),
        text(('What do we call animals without a backbone?', 'invertebrates', 'invertebrate'),
             ('Comment appelle-t-on les animaux sans colonne vertébrale ?', 'invertébrés', 'invertébré'),
             ('Động vật không có xương sống gọi là gì?', 'động vật không xương sống', 'không xương sống', 'động vật không có xương sống'))],
    'three-kinds-of-skeleton': match(
        (('Hard outer covering', 'Bones inside', 'Body filled with fluid'),
         ("Enveloppe dure à l'extérieur", "Os à l'intérieur", 'Corps rempli de liquide'),
         ('Vỏ cứng bên ngoài', 'Xương bên trong', 'Cơ thể chứa đầy chất lỏng')),
        (1, 'What supports the dog?', 'Qu\'est-ce qui soutient le chien ?', 'Cơ thể chó được nâng đỡ nhờ gì?'),
        (0, 'What supports the crab?', 'Qu\'est-ce qui soutient le crabe ?', 'Cơ thể cua được nâng đỡ nhờ gì?'),
        (2, 'What supports the earthworm?', 'Qu\'est-ce qui soutient le ver de terre ?', 'Cơ thể giun đất được nâng đỡ nhờ gì?')),
    'make-a-food-chain': [
        text(('Fill the gap: grass → ____ → frog → snake', 'grasshopper'),
             ('Complète : herbe → ____ → grenouille → serpent', 'sauterelle'),
             ('Điền vào chỗ trống: cỏ → ____ → ếch → rắn', 'châu chấu', 'con châu chấu')),
        choice(0, ('What do the arrows show?', 'Where the energy goes', 'Who is the biggest', 'Who runs the fastest'),
               ('Que montrent les flèches ?', "Où va l'énergie", 'Qui est le plus grand', 'Qui court le plus vite'),
               ('Các mũi tên cho biết điều gì?', 'Năng lượng đi về đâu', 'Con nào lớn nhất', 'Con nào chạy nhanh nhất'))],
    'the-frogs-are-gone': match(
        (('There may be more', 'There may be less'), ('Il peut y en avoir plus', 'Il peut y en avoir moins'), ('Có thể nhiều lên', 'Có thể ít đi')),
        (0, 'What could happen to the number of grasshoppers?', 'Que peut-il arriver au nombre de sauterelles ?', 'Số châu chấu có thể thay đổi thế nào?'),
        (1, 'What could happen to the grass?', "Que peut-il arriver à l'herbe ?", 'Cỏ có thể thay đổi thế nào?'),
        (1, "What could happen to the snakes' food?", 'Que peut-il arriver à la nourriture des serpents ?', 'Thức ăn của rắn có thể thay đổi thế nào?')),
    'who-eats-what': match(
        (('Herbivore', 'Carnivore', 'Omnivore'), ('Herbivore', 'Carnivore', 'Omnivore'), ('Ăn cỏ', 'Ăn thịt', 'Ăn tạp')),
        (0, 'Cow', 'Vache', 'Bò'), (1, 'Lion', 'Lion', 'Sư tử'), (2, 'Pig', 'Cochon', 'Lợn'),
        (0, 'Rabbit', 'Lapin', 'Thỏ'), (1, 'Eagle', 'Aigle', 'Đại bàng'), (2, 'Brown bear', 'Ours brun', 'Gấu nâu')),
    'two-life-cycles': [
        choice(0, ('Which animal changes its body shape completely?', 'The frog', 'The dog'), ('Quel animal change complètement de forme ?', 'La grenouille', 'Le chien'),
               ('Con nào thay đổi hẳn hình dạng cơ thể?', 'Ếch', 'Chó')),
        text(('What hatches from a frog\'s egg?', 'tadpole', 'tadpoles'),
             ("Qu'est-ce qui sort d'un œuf de grenouille ?", 'têtard', 'têtards'),
             ('Trứng ếch nở ra con gì?', 'nòng nọc', 'con nòng nọc'))],
    'the-plants-recipe': [
        text(('The energy comes from ____.', 'sunlight', 'sun', 'light', 'light from the sun'),
             ("L'énergie vient de ____.", 'la lumière du soleil', 'soleil', 'lumière'),
             ('Năng lượng đến từ ____.', 'ánh sáng mặt trời', 'mặt trời', 'ánh nắng', 'ánh sáng', 'nắng')),
        text(('From the soil, the plant takes in ____.', 'water'), ('Dans le sol, la plante absorbe ____.', "l'eau"), ('Từ đất, cây hút ____.', 'nước')),
        text(('From the air, it takes in the gas ____.', 'carbon dioxide', 'CO2'),
             ("Dans l'air, elle prend un gaz : ____.", 'dioxyde de carbone', 'gaz carbonique', 'CO2'),
             ('Từ không khí, cây lấy khí ____.', 'cacbonic', 'khí cacbonic', 'carbon dioxide', 'các-bô-níc', 'CO2', 'cacbon đioxit')),
        text(('It gives off the gas ____.', 'oxygen', 'O2'), ('Elle rejette un gaz : ____.', 'dioxygène', 'oxygène', 'O2'),
             ('Cây thải ra khí ____.', 'oxy', 'oxi', 'ô-xy', 'ô-xi', 'khí oxy', 'khí oxi', 'oxygen', 'O2'))],
    'inside-the-leaf-factory': match(
        (('Lets gases in and out', 'Traps light energy', 'Brings water to the leaves'),
         ('Laisser entrer et sortir les gaz', "Capter l'énergie lumineuse", "Apporter l'eau aux feuilles"),
         ('Cho khí ra vào', 'Hấp thụ năng lượng ánh sáng', 'Đưa nước lên lá')),
        (1, 'Chlorophyll', 'Chlorophylle', 'Chất diệp lục'),
        (0, 'Tiny holes in the leaf (stomata)', 'Petits trous de la feuille (stomates)', 'Các lỗ nhỏ trên lá (khí khổng)'),
        (2, 'Stem', 'Tige', 'Thân')),
    'the-water-skeleton': [
        choice(0, ('Which stick stays firm?', 'The one in water', 'The one on the plate'), ('Quelle branche reste ferme ?', "Celle dans l'eau", "Celle sur l'assiette"),
               ('Cọng nào vẫn cứng?', 'Cọng cắm trong nước', 'Cọng để trên đĩa')),
        text(('What did the cells of the other stick lose?', 'water'), ("Qu'ont perdu les cellules de l'autre branche ?", "de l'eau"),
             ('Tế bào của cọng còn lại đã mất gì?', 'nước', 'mất nước'))],
    'a-leaf-in-the-dark': [
        choice(1, ('How does the covered part often look?', 'Darker green', 'Paler', 'Blue'), ('À quoi ressemble souvent la partie couverte ?', 'Plus verte', 'Plus pâle', 'Bleue'),
               ('Phần bị che thường trông thế nào?', 'Xanh đậm hơn', 'Nhạt màu hơn', 'Màu xanh dương')),
        text(('What green substance do leaves need light to keep making?', 'chlorophyll'),
             ('Quelle substance verte les feuilles fabriquent-elles grâce à la lumière ?', 'chlorophylle'),
             ('Lá cần ánh sáng để tiếp tục tạo ra chất màu xanh lục nào?', 'chất diệp lục', 'diệp lục', 'diệp lục tố', 'chlorophyll'))],
    'food-group-sort': match(
        (('Fat', 'Vitamins', 'Carbohydrate', 'Protein'), ('Lipides', 'Vitamines', 'Glucides', 'Protéines'), ('Chất béo', 'Vitamin', 'Tinh bột đường', 'Chất đạm')),
        (2, 'Rice', 'Riz', 'Cơm'), (3, 'Beans', 'Haricots', 'Đậu'), (0, 'Olive oil', "Huile d'olive", 'Dầu ô liu'), (1, 'Orange', 'Orange', 'Cam')),
    'untangle-the-food-web': [
        choice((1, 3), ('The mice disappear. Which animals lose a food source?', 'Grasshoppers', 'Snakes', 'Frogs', 'Hawks'),
               ('Les souris disparaissent. Quels animaux perdent une source de nourriture ?', 'Sauterelles', 'Serpents', 'Grenouilles', 'Buses'),
               ('Chuột biến mất. Những con vật nào mất một nguồn thức ăn?', 'Châu chấu', 'Rắn', 'Ếch', 'Diều hâu')),
        text(('Which animal might the snakes then eat more of?', 'frogs', 'frog'),
             ('Quel animal les serpents pourraient-ils alors manger davantage ?', 'grenouilles', 'grenouille'),
             ('Khi đó rắn có thể ăn nhiều con gì hơn?', 'ếch', 'con ếch'))],
    'plant-cell-or-animal-cell': [choice((1, 2),
        ('Which parts are found only in the plant cell?', 'Nucleus', 'Cell wall', 'Chloroplasts', 'Cell membrane', 'Mitochondria'),
        ('Quelles parties se trouvent seulement dans la cellule végétale ?', 'Noyau', 'Paroi cellulaire', 'Chloroplastes', 'Membrane cellulaire', 'Mitochondries'),
        ('Phần nào chỉ có ở tế bào thực vật?', 'Nhân', 'Thành tế bào', 'Lục lạp', 'Màng tế bào', 'Ti thể'))],
    'match-the-body-system': match(
        (('Digestive', 'Skeletal', 'Urinary', 'Circulatory', 'Respiratory'), ('Digestif', 'Squelettique', 'Urinaire', 'Circulatoire', 'Respiratoire'),
         ('Hệ tiêu hóa', 'Hệ xương', 'Hệ tiết niệu', 'Hệ tuần hoàn', 'Hệ hô hấp')),
        (3, 'Heart', 'Cœur', 'Tim'), (4, 'Lungs', 'Poumons', 'Phổi'), (0, 'Stomach', 'Estomac', 'Dạ dày'), (2, 'Kidneys', 'Reins', 'Thận'), (1, 'Bones', 'Os', 'Xương')),
    'pulse-check': [
        choice(0, ('What happens to your pulse after marching?', 'It goes up', 'It goes down', 'It stops'), ('Que fait ton pouls après la marche ?', 'Il augmente', 'Il diminue', "Il s'arrête"),
               ('Sau khi giậm chân, nhịp mạch của em thế nào?', 'Tăng lên', 'Giảm xuống', 'Ngừng lại')),
        text(('Which gas does the blood bring to the working muscles?', 'oxygen', 'O2'),
             ('Quel gaz le sang apporte-t-il aux muscles qui travaillent ?', 'oxygène', 'dioxygène', 'O2'),
             ('Máu đưa khí gì đến các cơ đang hoạt động?', 'oxy', 'oxi', 'ô-xy', 'ô-xi', 'khí oxy', 'khí oxi', 'oxygen', 'O2'))],
    'the-missing-bones': [
        text(('What is the difference between 300 and 206?', '94', 'about 94'), ('Quelle est la différence entre 300 et 206 ?', '94', 'environ 94'),
             ('300 và 206 chênh lệch bao nhiêu?', '94', 'khoảng 94')),
        choice(1, ('Where did the bones go?', 'They fell out', 'Many small bones joined together', 'They turned into muscle'),
               ('Où sont passés les os ?', 'Ils sont tombés', 'Beaucoup de petits os se sont soudés', 'Ils sont devenus des muscles'),
               ('Những chiếc xương đó đi đâu?', 'Rụng mất', 'Nhiều xương nhỏ dính liền lại với nhau', 'Biến thành cơ'))],
    'name-the-kingdom': match(
        (('Animals', 'Plants', 'Fungi', 'Bacteria'), ('Animaux', 'Plantes', 'Champignons', 'Bactéries'), ('Động vật', 'Thực vật', 'Nấm', 'Vi khuẩn')),
        (1, 'Oak tree', 'Chêne', 'Cây sồi'), (2, 'Mushroom', 'Champignon', 'Cây nấm'), (0, 'Dolphin', 'Dauphin', 'Cá heo'),
        (3, 'Yogurt bacteria', 'Bactéries du yaourt', 'Vi khuẩn sữa chua')),
    'train-your-brain': [choice(1,
        ('Which way of learning often works better?', 'Reading the words again and again', 'Covering the words and testing yourself'),
        ('Quelle façon d\'apprendre marche souvent mieux ?', 'Relire les mots plusieurs fois', 'Cacher les mots et se tester'),
        ('Cách học nào thường hiệu quả hơn?', 'Đọc đi đọc lại các từ', 'Che từ đi rồi tự kiểm tra'))],
}


def problems(question):
    """What is wrong with a question's shape: options or answers that don't line up between the languages."""
    versions = [question, *question['translations'].values()]
    if question['type'] == 'text':
        return [] if all(v['prompt'] and v['accept'] for v in versions) else ['empty prompt or answers']
    sizes = {len(v['options']) for v in versions}
    unique = all(len(set(v['options'])) == len(v['options']) for v in versions)
    inside = question['correct'] and max(question['correct']) < min(sizes)
    return [] if len(sizes) == 1 and unique and inside else ['options differ between languages, repeat, or miss the right one']
