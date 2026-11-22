update experiment set safety = $json$[
  {"text": "Do it on a tray or in the sink: the foam spills over.", "translations": {"fr": {"text": "Fais-le sur un plateau ou dans l'évier : la mousse déborde."}, "vi": {"text": "Làm trên khay hoặc trong bồn rửa: bọt sẽ trào ra ngoài."}}},
  {"text": "Keep the vinegar away from your eyes. If it splashes, rinse with water.", "translations": {"fr": {"text": "Garde le vinaigre loin de tes yeux. S'il éclabousse, rince à l'eau."}, "vi": {"text": "Giữ giấm xa mắt. Nếu bị bắn vào, rửa ngay bằng nước."}}},
  {"text": "Don't drink or taste the mixture.", "translations": {"fr": {"text": "Ne bois pas et ne goûte pas le mélange."}, "vi": {"text": "Không uống hay nếm hỗn hợp."}}},
  {"text": "Food colouring can stain: wear old clothes.", "translations": {"fr": {"text": "Le colorant peut tacher : mets de vieux vêtements."}, "vi": {"text": "Phẩm màu có thể làm bẩn: mặc quần áo cũ."}}}
]$json$::jsonb
where slug = 'mini-volcano';
