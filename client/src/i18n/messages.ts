// Interface text in every supported language.
// `en` is the source: fr and vi must have exactly the same keys (checked by the type and by messages.test.ts).
// Placeholders look like {name} and are filled in by t(key, { name }).

export const en = {
  'brand.home': 'Our Summer, home',

  'nav.cases': 'Case Studies',
  'nav.practice': 'Practice',
  'nav.lab': 'Device Lab',
  'nav.guides': 'Guides',
  'nav.main': 'Main',
  'nav.comingSoon': 'Coming soon',
  'nav.menu': 'Menu',
  'nav.openMenu': 'Open menu',
  'nav.closeMenu': 'Close menu',

  'lang.menu': 'Language',
  'lang.current': 'Language: {name}',

  'theme.toDark': 'Switch to dark theme',
  'theme.toLight': 'Switch to light theme',

  'auth.signIn': 'Sign in',

  'cases.heading': 'Real problems from around the world. Pick one and build the fix',
  'cases.loading': 'Loading case studies',
  'cases.errorTitle': 'Something went wrong',
  'cases.errorBody': "We couldn't load the case studies.",
  'cases.retry': 'Try again',
  'cases.empty': 'No case studies yet. Check back soon.',
  'cases.pastEnd': "This page doesn't exist.",
  'cases.goToFirst': 'Go to page 1',
  'cases.minutes': '{n} min',
  'cases.devices': 'Devices',
  'cases.moreDevices': '+{n} more',
  'cases.kit': 'Kit: {name}',

  'cases.searchLabel': 'Search case studies',
  'cases.searchPlaceholder': 'Search case studies…',
  'cases.clearSearch': 'Clear search',
  'cases.count_one': '{count} case study',
  'cases.count_other': '{count} case studies',
  'cases.noMatches': 'No case studies match your search.',
  'cases.clearSearchAndFilters': 'Clear search and filters',

  'filters.label': 'Filters',
  'filters.age': 'Age group',
  'filters.difficulty': 'Difficulty',
  'filters.device': 'Device',
  'filters.withCount': '{label} · {n}',
  'filters.active': 'Active filters',
  'filters.remove': 'Remove filter: {label}',
  'filters.clearAll': 'Clear all',
  'filters.done': 'Done',

  'ageGroup.primary': 'Primary',
  'ageGroup.secondary': 'Secondary',
  'ageGroup.high_school': 'High school',

  'difficulty.1': 'Beginner',
  'difficulty.2': 'Intermediate',
  'difficulty.3': 'Advanced',

  'deviceKind.legend': 'Device types',
  'deviceKind.sensor': 'Sensor',
  'deviceKind.controller': 'Controller',
  'deviceKind.actuator': 'Actuator',
  'deviceKind.connectivity': 'Connectivity',

  'domain.smart_home': 'Smart home',
  'domain.smart_city': 'Smart city',
  'domain.smart_farm': 'Smart farm',
  'domain.health': 'Health',
  'domain.environment': 'Environment',

  'pagination.label': 'Pagination',
  'pagination.previous': '← Previous',
  'pagination.next': 'Next →',
  'pagination.page': 'Page {n}',
  'pagination.pageOf': 'Page {page} of {total}',
  'pagination.showing': 'Showing {from}–{to} of {total}',

  'caseStudy.comingSoon': 'Coming soon',
  'caseStudy.notBuilt': "The page for {slug} isn't built yet.",
  'caseStudy.backToList': '← All case studies',
} as const

export type MessageKey = keyof typeof en
export type Messages = Record<MessageKey, string>

export const fr: Messages = {
  'brand.home': 'Our Summer, accueil',

  'nav.cases': 'Études de cas',
  'nav.practice': 'Pratique',
  'nav.lab': 'Labo d’appareils',
  'nav.guides': 'Guides',
  'nav.main': 'Principal',
  'nav.comingSoon': 'Bientôt disponible',
  'nav.menu': 'Menu',
  'nav.openMenu': 'Ouvrir le menu',
  'nav.closeMenu': 'Fermer le menu',

  'lang.menu': 'Langue',
  'lang.current': 'Langue : {name}',

  'theme.toDark': 'Passer au thème sombre',
  'theme.toLight': 'Passer au thème clair',

  'auth.signIn': 'Se connecter',

  'cases.heading': 'Des problèmes réels du monde entier. Choisis-en un et construis la solution',
  'cases.loading': 'Chargement des études de cas',
  'cases.errorTitle': 'Une erreur est survenue',
  'cases.errorBody': 'Impossible de charger les études de cas.',
  'cases.retry': 'Réessayer',
  'cases.empty': 'Aucune étude de cas pour l’instant. Reviens bientôt.',
  'cases.pastEnd': 'Cette page n’existe pas.',
  'cases.goToFirst': 'Aller à la page 1',
  'cases.minutes': '{n} min',
  'cases.devices': 'Appareils',
  'cases.moreDevices': '+{n} de plus',
  'cases.kit': 'Kit : {name}',

  'cases.searchLabel': 'Rechercher des études de cas',
  'cases.searchPlaceholder': 'Rechercher une étude de cas…',
  'cases.clearSearch': 'Effacer la recherche',
  'cases.count_one': '{count} étude de cas',
  'cases.count_other': '{count} études de cas',
  'cases.noMatches': 'Aucune étude de cas ne correspond à ta recherche.',
  'cases.clearSearchAndFilters': 'Effacer la recherche et les filtres',

  'filters.label': 'Filtres',
  'filters.age': 'Tranche d’âge',
  'filters.difficulty': 'Difficulté',
  'filters.device': 'Appareil',
  'filters.withCount': '{label} · {n}',
  'filters.active': 'Filtres actifs',
  'filters.remove': 'Retirer le filtre : {label}',
  'filters.clearAll': 'Tout effacer',
  'filters.done': 'Terminé',

  'ageGroup.primary': 'Primaire',
  'ageGroup.secondary': 'Collège',
  'ageGroup.high_school': 'Lycée',

  'difficulty.1': 'Débutant',
  'difficulty.2': 'Intermédiaire',
  'difficulty.3': 'Avancé',

  'deviceKind.legend': 'Types d’appareils',
  'deviceKind.sensor': 'Capteur',
  'deviceKind.controller': 'Contrôleur',
  'deviceKind.actuator': 'Actionneur',
  'deviceKind.connectivity': 'Connectivité',

  'domain.smart_home': 'Maison connectée',
  'domain.smart_city': 'Ville intelligente',
  'domain.smart_farm': 'Ferme connectée',
  'domain.health': 'Santé',
  'domain.environment': 'Environnement',

  'pagination.label': 'Pagination',
  'pagination.previous': '← Précédent',
  'pagination.next': 'Suivant →',
  'pagination.page': 'Page {n}',
  'pagination.pageOf': 'Page {page} sur {total}',
  'pagination.showing': '{from}–{to} sur {total}',

  'caseStudy.comingSoon': 'Bientôt disponible',
  'caseStudy.notBuilt': 'La page {slug} n’est pas encore prête.',
  'caseStudy.backToList': '← Toutes les études de cas',
}

export const vi: Messages = {
  'brand.home': 'Our Summer, trang chủ',

  'nav.cases': 'Tình huống thực tế',
  'nav.practice': 'Luyện tập',
  'nav.lab': 'Xưởng thiết bị',
  'nav.guides': 'Hướng dẫn',
  'nav.main': 'Chính',
  'nav.comingSoon': 'Sắp ra mắt',
  'nav.menu': 'Menu',
  'nav.openMenu': 'Mở menu',
  'nav.closeMenu': 'Đóng menu',

  'lang.menu': 'Ngôn ngữ',
  'lang.current': 'Ngôn ngữ: {name}',

  'theme.toDark': 'Chuyển sang giao diện tối',
  'theme.toLight': 'Chuyển sang giao diện sáng',

  'auth.signIn': 'Đăng nhập',

  'cases.heading': 'Những vấn đề thực tế khắp thế giới. Chọn một và tự xây giải pháp',
  'cases.loading': 'Đang tải các tình huống',
  'cases.errorTitle': 'Đã xảy ra lỗi',
  'cases.errorBody': 'Không tải được các tình huống.',
  'cases.retry': 'Thử lại',
  'cases.empty': 'Chưa có tình huống nào. Bạn quay lại sau nhé.',
  'cases.pastEnd': 'Trang này không tồn tại.',
  'cases.goToFirst': 'Về trang 1',
  'cases.minutes': '{n} phút',
  'cases.devices': 'Thiết bị',
  'cases.moreDevices': '+{n} thiết bị khác',
  'cases.kit': 'Bộ kit: {name}',

  'cases.searchLabel': 'Tìm tình huống',
  'cases.searchPlaceholder': 'Tìm tình huống thực tế…',
  'cases.clearSearch': 'Xóa tìm kiếm',
  'cases.count_one': '{count} tình huống',
  'cases.count_other': '{count} tình huống',
  'cases.noMatches': 'Không có tình huống nào phù hợp với tìm kiếm của bạn.',
  'cases.clearSearchAndFilters': 'Xóa tìm kiếm và bộ lọc',

  'filters.label': 'Bộ lọc',
  'filters.age': 'Độ tuổi',
  'filters.difficulty': 'Độ khó',
  'filters.device': 'Thiết bị',
  'filters.withCount': '{label} · {n}',
  'filters.active': 'Bộ lọc đang dùng',
  'filters.remove': 'Bỏ bộ lọc: {label}',
  'filters.clearAll': 'Xóa tất cả',
  'filters.done': 'Xong',

  'ageGroup.primary': 'Tiểu học',
  'ageGroup.secondary': 'Trung học cơ sở',
  'ageGroup.high_school': 'Trung học phổ thông',

  'difficulty.1': 'Cơ bản',
  'difficulty.2': 'Trung bình',
  'difficulty.3': 'Nâng cao',

  'deviceKind.legend': 'Loại thiết bị',
  'deviceKind.sensor': 'Cảm biến',
  'deviceKind.controller': 'Bộ điều khiển',
  'deviceKind.actuator': 'Cơ cấu chấp hành',
  'deviceKind.connectivity': 'Kết nối',

  'domain.smart_home': 'Nhà thông minh',
  'domain.smart_city': 'Thành phố thông minh',
  'domain.smart_farm': 'Nông trại thông minh',
  'domain.health': 'Sức khỏe',
  'domain.environment': 'Môi trường',

  'pagination.label': 'Phân trang',
  'pagination.previous': '← Trước',
  'pagination.next': 'Tiếp →',
  'pagination.page': 'Trang {n}',
  'pagination.pageOf': 'Trang {page}/{total}',
  'pagination.showing': 'Hiển thị {from}–{to} trên {total}',

  'caseStudy.comingSoon': 'Sắp ra mắt',
  'caseStudy.notBuilt': 'Trang {slug} chưa được làm.',
  'caseStudy.backToList': '← Tất cả tình huống',
}
