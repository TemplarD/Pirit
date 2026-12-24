'use client'

import { createContext, useContext, useEffect, useState } from 'react'

type Language = 'ru' | 'en'

interface Translations {
  [key: string]: {
    [key in Language]: string
  }
}

const translations: Translations = {
  // Навигация
  'nav.sales': { ru: 'Продажа', en: 'Sales' },
  'nav.repair': { ru: 'Ремонт', en: 'Repair' },
  'nav.constructor': { ru: 'Конструктор', en: 'Constructor' },
  'nav.contacts': { ru: 'Контакты', en: 'Contacts' },
  
  // Главная страница
  'home.title': { ru: 'ГриндерМастер', en: 'GrinderMaster' },
  'home.subtitle': { ru: 'Профессиональные гриндеры и услуги ремонта', en: 'Professional grinders and repair services' },
  'home.buyGrinder': { ru: 'Купить гриндер', en: 'Buy Grinder' },
  'home.repairEquipment': { ru: 'Ремонт оборудования', en: 'Equipment Repair' },
  'home.whyChooseUs': { ru: 'Почему выбирают нас', en: 'Why Choose Us' },
  'home.qualityGuarantee': { ru: 'Гарантия качества', en: 'Quality Guarantee' },
  'home.qualityDesc': { ru: 'Все оборудование проходит строгий контроль качества перед продажей', en: 'All equipment undergoes strict quality control before sale' },
  'home.fastRepair': { ru: 'Быстрый ремонт', en: 'Fast Repair' },
  'home.repairDesc': { ru: 'Ремонт оборудования в кратчайшие сроки с гарантией', en: 'Equipment repair in the shortest time with warranty' },
  'home.experience': { ru: 'Опыт работы', en: 'Experience' },
  'home.experienceDesc': { ru: 'Более 10 лет на рынке оборудования для обработки металла', en: 'Over 10 years in metal processing equipment market' },
  'home.readyToStart': { ru: 'Готовы начать работу?', en: 'Ready to Start?' },
  'home.contactDesc': { ru: 'Свяжитесь с нами прямо сейчас и получите бесплатную консультацию', en: 'Contact us now and get a free consultation' },
  'home.call': { ru: 'Позвонить', en: 'Call' },
  'home.request': { ru: 'Оставить заявку', en: 'Leave Request' },

  // Конструктор
  'constructor.title': { ru: 'Конструктор гриндеров', en: 'Grinder Constructor' },
  'constructor.components': { ru: 'Компоненты', en: 'Components' },
  'constructor.configuration': { ru: 'Конфигурация', en: 'Configuration' },
  'constructor.total': { ru: 'Итого:', en: 'Total:' },
  'constructor.zoom': { ru: 'Зум:', en: 'Zoom:' },
  'constructor.save': { ru: 'Сохранить', en: 'Save' },
  'constructor.reset': { ru: 'Сбросить', en: 'Reset' },
  'constructor.base': { ru: 'Основание', en: 'Base' },
  'constructor.motor': { ru: 'Двигатель', en: 'Motor' },
  'constructor.frame': { ru: 'Рама', en: 'Frame' },
  'constructor.standard': { ru: 'Стандартное', en: 'Standard' },
  'constructor.reinforced': { ru: 'Усиленное', en: 'Reinforced' },
  'constructor.required': { ru: '* Обязательно', en: '* Required' },
  'constructor.notSelected': { ru: 'Не выбрано', en: 'Not selected' },
  
  // 3D секция
  '3d.title': { ru: '3D модель оборудования', en: '3D Equipment Model' },
  '3d.instruction': { ru: 'Вращайте модель мышкой для детального просмотра', en: 'Rotate the model with mouse for detailed view' },
  
  // Продажа
  'sales.title': { ru: 'Продажа гриндеров', en: 'Grinder Sales' },
  'sales.subtitle': { ru: 'Профессиональное оборудование для обработки металла с гарантией качества', en: 'Professional metal processing equipment with quality guarantee' },
  'sales.categories.all': { ru: 'Все товары', en: 'All Products' },
  'sales.categories.grinders': { ru: 'Гриндеры', en: 'Grinders' },
  'sales.categories.beltSanders': { ru: 'Ленточные шлифовальные станки', en: 'Belt Sanders' },
  'sales.categories.accessories': { ru: 'Аксессуары', en: 'Accessories' },
  'sales.buyButton': { ru: 'Купить', en: 'Buy' },
  'sales.orderFormTitle': { ru: 'Оформить заказ', en: 'Place Order' },
  'sales.form.name': { ru: 'Ваше имя', en: 'Your Name' },
  'sales.form.namePlaceholder': { ru: 'Иван Иванов', en: 'John Smith' },
  'sales.form.phone': { ru: 'Телефон', en: 'Phone' },
  'sales.form.phonePlaceholder': { ru: '+7 (999) 123-45-67', en: '+1 (555) 123-4567' },
  'sales.form.email': { ru: 'Email', en: 'Email' },
  'sales.form.emailPlaceholder': { ru: 'ivan@example.com', en: 'john@example.com' },
  'sales.form.product': { ru: 'Товар', en: 'Product' },
  'sales.form.selectProduct': { ru: 'Выберите товар', en: 'Select product' },
  'sales.form.message': { ru: 'Сообщение', en: 'Message' },
  'sales.form.messagePlaceholder': { ru: 'Дополнительная информация...', en: 'Additional information...' },
  'sales.form.submitButton': { ru: 'Отправить заказ', en: 'Send Order' },
  'sales.advantages.title': { ru: 'Наши преимущества', en: 'Our Advantages' },
  'sales.advantages.quality': { ru: 'Качество', en: 'Quality' },
  'sales.advantages.qualityDesc': { ru: 'Гарантия качества на все оборудование', en: 'Quality guarantee on all equipment' },
  'sales.advantages.delivery': { ru: 'Доставка', en: 'Delivery' },
  'sales.advantages.deliveryDesc': { ru: 'Быстрая доставка по всей России', en: 'Fast delivery across Russia' },
  'sales.advantages.warranty': { ru: 'Гарантия', en: 'Warranty' },
  'sales.advantages.warrantyDesc': { ru: 'Расширенная гарантия на все товары', en: 'Extended warranty on all products' },
  'sales.whyBuy': { ru: 'Почему покупают у нас', en: 'Why Buy From Us' },
  'sales.fastDelivery': { ru: 'Быстрая доставка', en: 'Fast Delivery' },
  'sales.deliveryDesc': { ru: 'Доставка по всей России за 3-7 дней', en: 'Delivery across Russia within 3-7 days' },
  'sales.warranty': { ru: 'Гарантия 2 года', en: '2 Year Warranty' },
  'sales.warrantyDesc': { ru: 'Полное гарантийное обслуживание', en: 'Full warranty service' },
  'sales.installment': { ru: 'Рассрочка', en: 'Installment Plan' },
  'sales.installmentDesc': { ru: 'Удобные условия оплаты', en: 'Convenient payment terms' },
  'sales.training': { ru: 'Обучение', en: 'Training' },
  'sales.trainingDesc': { ru: 'Бесплатное обучение работе', en: 'Free operation training' },
  'sales.calculate': { ru: 'Рассчитать стоимость', en: 'Calculate Cost' },
  'sales.products.grinder2000': { ru: 'Гриндер ГМ-2000 - базовая модель для небольших мастерских', en: 'Grinder GM-2000 - basic model for small workshops' },
  'sales.products.grinder3000': { ru: 'Гриндер ГМ-3000 - профессиональная модель', en: 'Grinder GM-3000 - professional model' },
  'sales.products.beltSander150': { ru: 'Ленточный шлифовальный станок ЛШС-150', en: 'Belt Sander LS-150' },
  'sales.products.accessories': { ru: 'Набор абразивных лент для гриндеров', en: 'Set of abrasive belts for grinders' },
  
  // Ремонт
  'repair.title': { ru: 'Ремонт оборудования', en: 'Equipment Repair' },
  'repair.subtitle': { ru: 'Профессиональный ремонт и обслуживание гриндеров с гарантией качества', en: 'Professional repair and maintenance of grinders with quality guarantee' },
  'repair.services': { ru: 'Наши услуги', en: 'Our Services' },
  'repair.services.all': { ru: 'Все услуги', en: 'All Services' },
  'repair.services.diagnostics': { ru: 'Диагностика', en: 'Diagnostics' },
  'repair.services.maintenance': { ru: 'Обслуживание', en: 'Maintenance' },
  'repair.services.emergency': { ru: 'Экстренный ремонт', en: 'Emergency Repair' },
  'repair.services.modernization': { ru: 'Модернизация', en: 'Modernization' },
  'repair.serviceList.diagnostics.name': { ru: 'Диагностика неисправностей', en: 'Diagnostics' },
  'repair.serviceList.diagnostics.desc': { ru: 'Полная диагностика оборудования с выявлением всех неисправностей', en: 'Complete equipment diagnostics with identification of all faults' },
  'repair.serviceList.maintenance.name': { ru: 'Техническое обслуживание', en: 'Maintenance Service' },
  'repair.serviceList.maintenance.desc': { ru: 'Регулярное обслуживание для продления срока службы', en: 'Regular maintenance to extend service life' },
  'repair.serviceList.emergency.name': { ru: 'Экстренный ремонт', en: 'Emergency Repair' },
  'repair.serviceList.emergency.desc': { ru: 'Срочный ремонт оборудования на вашем объекте', en: 'Urgent equipment repair at your facility' },
  'repair.serviceList.modernization.name': { ru: 'Модернизация', en: 'Modernization' },
  'repair.serviceList.modernization.desc': { ru: 'Обновление оборудования до современных стандартов', en: 'Equipment upgrade to modern standards' },
  'repair.diagnosticsDesc': { ru: 'Полная диагностика оборудования с выявлением всех неисправностей', en: 'Complete equipment diagnostics with identification of all faults' },
  'repair.motorReplacement': { ru: 'Замена двигателя', en: 'Motor Replacement' },
  'repair.motorDesc': { ru: 'Замена и настройка двигателей различной мощности', en: 'Replacement and adjustment of motors of various powers' },
  'repair.balancing': { ru: 'Балансировка', en: 'Balancing' },
  'repair.balancingDesc': { ru: 'Профессиональная балансировка валов и шкивов', en: 'Professional balancing of shafts and pulleys' },
  'repair.settings': { ru: 'Настройка', en: 'Settings' },
  'repair.settingsDesc': { ru: 'Полная настройка и калибровка оборудования', en: 'Complete setup and calibration of equipment' },
  'repair.oilChange': { ru: 'Замена масла', en: 'Oil Change' },
  'repair.oilDesc': { ru: 'Замена технических жидкостей и смазок', en: 'Replacement of technical fluids and lubricants' },
  'repair.warrantyRepair': { ru: 'Гарантийный ремонт', en: 'Warranty Repair' },
  'repair.warrantyRepairDesc': { ru: 'Ремонт оборудования в течение гарантийного периода', en: 'Equipment repair during warranty period' },
  'repair.orderButton': { ru: 'Заказать', en: 'Order' },
  'repair.formTitle': { ru: 'Оставить заявку на ремонт', en: 'Submit Repair Request' },
  'repair.form.name': { ru: 'Ваше имя', en: 'Your Name' },
  'repair.form.namePlaceholder': { ru: 'Иван Иванов', en: 'John Smith' },
  'repair.form.phone': { ru: 'Телефон', en: 'Phone' },
  'repair.form.phonePlaceholder': { ru: '+7 (999) 123-45-67', en: '+1 (555) 123-4567' },
  'repair.form.email': { ru: 'Email', en: 'Email' },
  'repair.form.emailPlaceholder': { ru: 'ivan@example.com', en: 'john@example.com' },
  'repair.form.equipment': { ru: 'Оборудование', en: 'Equipment' },
  'repair.form.equipmentPlaceholder': { ru: 'Модель гриндера...', en: 'Grinder model...' },
  'repair.form.problem': { ru: 'Описание проблемы', en: 'Problem Description' },
  'repair.form.problemPlaceholder': { ru: 'Опишите неисправность...', en: 'Describe the issue...' },
  'repair.form.message': { ru: 'Дополнительная информация', en: 'Additional Information' },
  'repair.form.messagePlaceholder': { ru: 'Комментарии...', en: 'Comments...' },
  'repair.form.submitButton': { ru: 'Отправить заявку', en: 'Send Request' },
  'repair.advantages.title': { ru: 'Наши преимущества', en: 'Our Advantages' },
  'repair.advantages.speed': { ru: 'Скорость', en: 'Speed' },
  'repair.advantages.speedDesc': { ru: 'Быстрое выполнение ремонтных работ', en: 'Fast completion of repair work' },
  'repair.advantages.quality': { ru: 'Качество', en: 'Quality' },
  'repair.advantages.qualityDesc': { ru: 'Гарантия качества на все виды ремонта', en: 'Quality guarantee on all types of repairs' },
  'repair.advantages.warranty': { ru: 'Гарантия', en: 'Warranty' },
  'repair.advantages.warrantyDesc': { ru: 'Гарантия на выполненные работы', en: 'Warranty on work performed' },
  'repair.free': { ru: 'Бесплатно', en: 'Free' },
  'repair.onlineDiagnostics': { ru: 'Онлайн-диагностика', en: 'Online Diagnostics' },
  'repair.equipmentType': { ru: 'Тип оборудования', en: 'Equipment Type' },
  'repair.symptoms': { ru: 'Симптомы неисправности', en: 'Fault Symptoms' },
  'repair.noise': { ru: 'Странный шум при работе', en: 'Strange noise during operation' },
  'repair.vibration': { ru: 'Вибрация', en: 'Vibration' },
  'repair.notStarting': { ru: 'Не включается', en: 'Not starting' },
  'repair.overheating': { ru: 'Перегрев', en: 'Overheating' },
  'repair.poorGrinding': { ru: 'Плохое качество шлифовки', en: 'Poor grinding quality' },
  'repair.yourName': { ru: 'Ваше имя', en: 'Your Name' },
  'repair.phone': { ru: 'Телефон', en: 'Phone' },
  'repair.additionalInfo': { ru: 'Дополнительная информация', en: 'Additional Information' },
  'repair.describeProblem': { ru: 'Опишите проблему подробнее...', en: 'Describe the problem in more detail...' },
  'repair.sendRequest': { ru: 'Отправить заявку', en: 'Send Request' },
  
  // Контакты
  'contacts.title': { ru: 'Контакты', en: 'Contacts' },
  'contacts.subtitle': { ru: 'Свяжитесь с нами для консультации или заказа оборудования', en: 'Contact us for consultation or equipment order' },
  'contacts.contactInfo': { ru: 'Контактная информация', en: 'Contact Information' },
  'contacts.address': { ru: 'Адрес', en: 'Address' },
  'contacts.addressText': { ru: '610000, Киров', en: '610000, Kirov' },
  'contacts.office': { ru: 'Бизнес-центр "Промышленный", офис 305', en: '"Promyshlenny" Business Center, Office 305' },
  'contacts.tel': { ru: 'Телефон', en: 'Phone' },
  'contacts.multiChannel': { ru: 'Многоканальный, с 9:00 до 18:00', en: 'Multi-channel, from 9:00 to 18:00' },
  'contacts.emailDesc': { ru: 'Для писем и коммерческих предложений', en: 'For letters and business proposals' },
  'contacts.hours': { ru: 'Часы работы', en: 'Working Hours' },
  'contacts.hoursText': { ru: 'Пн-Пт: 9:00 - 18:00, Сб: 10:00 - 16:00', en: 'Mon-Fri: 9:00 - 18:00, Sat: 10:00 - 16:00' },
  'contacts.formTitle': { ru: 'Отправить сообщение', en: 'Send Message' },
  'contacts.name': { ru: 'Ваше имя', en: 'Your Name' },
  'contacts.namePlaceholder': { ru: 'Иван Иванов', en: 'John Smith' },
  'contacts.phone': { ru: 'Телефон', en: 'Phone' },
  'contacts.phonePlaceholder': { ru: '+7 (999) 123-45-67', en: '+1 (555) 123-4567' },
  'contacts.email': { ru: 'Email', en: 'Email' },
  'contacts.emailPlaceholder': { ru: 'ivan@example.com', en: 'john@example.com' },
  'contacts.message': { ru: 'Сообщение', en: 'Message' },
  'contacts.messagePlaceholder': { ru: 'Ваше сообщение...', en: 'Your message...' },
  'contacts.sendButton': { ru: 'Отправить', en: 'Send' },
  'contacts.mapTitle': { ru: 'Как нас найти', en: 'How to Find Us' },
  'contacts.mapPlaceholder': { ru: 'Интерактивная карта', en: 'Interactive Map' },
  'contacts.directions': { ru: 'Проезд', en: 'Directions' },
  'contacts.metro': { ru: 'м. Текстильщики, 5 минут пешком', en: 'Tekstilshchiki metro, 5 minutes walk' },
  'contacts.parking': { ru: 'Парковка', en: 'Parking' },
  'contacts.freeParking': { ru: 'Бесплатная на территории бизнес-центра', en: 'Free on business center territory' },
  
  // Футер
  'footer.companyDesc': { ru: 'Профессиональные гриндеры и услуги ремонта. Гарантия качества, сервисный центр, доставка по всей России.', en: 'Professional grinders and repair services. Quality guarantee, service center, delivery across Russia.' },
  'footer.quickRequest': { ru: 'Быстрая заявка', en: 'Quick Request' },
  'footer.yourName': { ru: 'Ваше имя', en: 'Your Name' },
  'footer.phone': { ru: 'Телефон', en: 'Phone' },
  'footer.sendRequest': { ru: 'Отправить заявку', en: 'Send Request' },
  'footer.services': { ru: 'Услуги', en: 'Services' },
  'footer.grinderSales': { ru: 'Продажа гриндеров', en: 'Grinder Sales' },
  'footer.equipmentRepair': { ru: 'Ремонт оборудования', en: 'Equipment Repair' },
  'footer.diagnostics': { ru: 'Диагностика', en: 'Diagnostics' },
  'footer.maintenance': { ru: 'Обслуживание', en: 'Maintenance' },
  // Кнопки под заголовком каталога
  'sales.ctaOrder': { ru: 'Оформить заказ', en: 'Place an order' },
  'sales.ctaConsult': { ru: 'Задать вопрос', en: 'Ask a question' },

  // Подвал и доставка
  'footer.quickRequestText': { ru: 'Оставьте имя и телефон в форме заказа — менеджер свяжется в течение рабочего дня.', en: 'Leave your name and phone in the order form — our manager will contact you within one business day.' },
  'footer.privacy': { ru: 'Политика конфиденциальности', en: 'Privacy policy' },
  'sales.deliveryTitle': { ru: 'Доставка и оплата', en: 'Delivery and payment' },

  // Конструктор: подсказки и кнопки
  'constructor.panelHint': { ru: 'Панель появится, когда в базе будут узлы и компоненты.', en: 'The panel will appear once nodes and components are added to the database.' },
  'constructor.orderAssembly': { ru: 'Заказать сборку', en: 'Order assembly' },
  'constructor.requestSent': { ru: 'Заявка отправлена — менеджер свяжется с вами.', en: 'Request sent — our manager will contact you.' },

  // Главная: о компании и призыв к действию
  'home.aboutFeatureTitle': { ru: 'Профессиональные гриндеры', en: 'Professional grinders' },
  'home.aboutFeatureText': { ru: 'Широкий спектр моделей для индустриального применения', en: 'A wide range of models for industrial use' },
  'home.ctaTitle': { ru: 'Готовы начать сотрудничество?', en: 'Ready to work with us?' },
  'home.ctaText': { ru: 'Свяжитесь с нами сегодня, и мы поможем выбрать оптимальное оборудование для вашего бизнеса', en: 'Contact us today and we will help you choose the right equipment for your business' },

  // Корзина
  'cart.title': { ru: 'Корзина', en: 'Cart' },
  'cart.close': { ru: 'Закрыть корзину', en: 'Close cart' },
  'cart.empty': { ru: 'Корзина пуста', en: 'Your cart is empty' },
  'cart.toProducts': { ru: 'Перейти к товарам', en: 'Browse products' },
  'cart.total': { ru: 'Итого', en: 'Total' },
  'cart.checkout': { ru: 'Оформить заказ', en: 'Checkout' },
  'cart.remove': { ru: 'удалить', en: 'remove' },
  'cart.noPhoto': { ru: 'нет фото', en: 'no photo' },
  'cart.less': { ru: 'Меньше', en: 'Decrease' },
  'cart.more': { ru: 'Больше', en: 'Increase' },
  'cart.orderPlaced': { ru: 'Заказ оформлен!', en: 'Order placed!' },
  'cart.orderPlacedNumber': { ru: 'Заказ №{n} оформлен!', en: 'Order #{n} placed!' },
  'cart.orderNote': { ru: 'Менеджер свяжется с вами в ближайшее время.', en: 'Our manager will contact you shortly.' },
  'cart.errorOrder': { ru: 'Не удалось оформить заказ', en: 'Could not place the order' },
  'cart.errorSending': { ru: 'Ошибка отправки', en: 'Sending failed' },

  // Герой
  'hero.badgeNew': { ru: 'Новинка', en: 'New' },
  'hero.prev': { ru: 'Предыдущий слайд', en: 'Previous slide' },
  'hero.next': { ru: 'Следующий слайд', en: 'Next slide' },

  // Переключатель темы
  'theme.toDark': { ru: 'Переключить на тёмную тему', en: 'Switch to dark theme' },
  'theme.toLight': { ru: 'Переключить на светлую тему', en: 'Switch to light theme' },

  // Конструктор: загрузка и отправка
  'constructor.loading': { ru: 'Загружаем компоненты…', en: 'Loading components…' },
  'constructor.unavailable': { ru: 'Конструктор пока недоступен', en: 'Constructor is unavailable' },
  'constructor.unavailableReason': { ru: 'Причина:', en: 'Reason:' },
  'constructor.noNodes': { ru: 'В базе нет узлов сборки — добавьте их в админке.', en: 'No assembly nodes in the database — add them in the admin panel.' },
  'constructor.saving': { ru: 'Сохраняем…', en: 'Saving…' },
  'constructor.sending': { ru: 'Отправляем…', en: 'Sending…' },
  'constructor.submitRequest': { ru: 'Отправить заявку', en: 'Send request' },

  // Общие подписи
  'common.loadingSales': { ru: 'Загрузка товаров...', en: 'Loading products...' },
  'common.loadingServices': { ru: 'Загрузка услуг...', en: 'Loading services...' },
  'common.noPhoto': { ru: 'Фото скоро появится', en: 'Photo coming soon' },
  'common.back': { ru: 'Назад', en: 'Back' },
  'common.next': { ru: 'Вперёд', en: 'Next' },
  'common.sending': { ru: 'Отправка...', en: 'Sending...' },
  'common.consent': { ru: 'Согласен на обработку персональных данных согласно', en: 'I agree to the processing of personal data according to' },
  'common.privacyLink': { ru: 'политике конфиденциальности', en: 'the privacy policy' },
  'common.warranty': { ru: 'Гарантия', en: 'Warranty' },
  'sales.loadError': { ru: 'Не удалось загрузить товары. Попробуйте позже.', en: 'Failed to load products. Please try again later.' },
  'sales.empty': { ru: 'Товары в данной категории отсутствуют', en: 'No products in this category' },
  'sales.page': { ru: 'Страница', en: 'Page' },
  'repair.loadError': { ru: 'Не удалось загрузить услуги. Попробуйте позже.', en: 'Failed to load services. Please try again later.' },
  'repair.empty': { ru: 'Услуги в данной категории отсутствуют', en: 'No services in this category' },

  // Главный экран (герой)
  'hero.1.title': { ru: 'Профессиональные гриндеры для вашего бизнеса', en: 'Professional grinders for your business' },
  'hero.1.subtitle': { ru: 'Надёжное оборудование для индустриального применения', en: 'Reliable equipment for industrial use' },
  'hero.1.cta': { ru: 'Подробнее о продукции', en: 'Learn more' },
  'hero.2.title': { ru: 'Ремонт и обслуживание — быстро и качественно', en: 'Repair and maintenance — fast and reliable' },
  'hero.2.subtitle': { ru: 'Сервисный центр с гарантией качества на все услуги', en: 'Service center with a quality guarantee' },
  'hero.2.cta': { ru: 'Записаться на ремонт', en: 'Book a repair' },
  'hero.3.title': { ru: 'Доставка по России и установка на месте', en: 'Delivery across Russia and on-site installation' },
  'hero.3.subtitle': { ru: 'Быстрая доставка и профессиональная установка оборудования', en: 'Fast delivery and professional installation' },
  'hero.3.cta': { ru: 'Связаться с нами', en: 'Contact us' },

  // Главная: преимущества и о компании
  'home.whyTitle': { ru: 'Почему выбирают нас', en: 'Why choose us' },
  'home.whySubtitle': { ru: 'Профессиональные гриндеры с гарантией качества, быстрый ремонт и доставка по всей России', en: 'Professional grinders with a quality guarantee, fast repairs and delivery across Russia' },
  'home.advantage.quality.title': { ru: 'Гарантия качества', en: 'Quality guarantee' },
  'home.advantage.quality.desc': { ru: 'Все оборудование проходит строгий контроль качества перед отправкой. Условия гарантии зависят от модели и услуги.', en: 'Every machine passes strict quality control before shipping. Warranty terms depend on the model and service.' },
  'home.advantage.delivery.title': { ru: 'Быстрая доставка', en: 'Fast delivery' },
  'home.advantage.delivery.desc': { ru: 'Доставка по России в течение 3-5 дней. Профессиональная установка на месте от наших специалистов.', en: 'Delivery across Russia within 3-5 days. Professional on-site installation by our specialists.' },
  'home.advantage.experience.title': { ru: 'Опыт 15 лет', en: '15 years of experience' },
  'home.advantage.experience.desc': { ru: 'Профессиональный опыт в сфере продажи и ремонта промышленного оборудования. Более 5000 довольных клиентов.', en: 'Professional experience in sales and repair of industrial equipment. Over 5000 happy customers.' },
  'home.aboutTitle': { ru: 'О компании «ГриндерМастер»', en: 'About GrinderMaster' },
  'home.aboutText1': { ru: 'Мы специализируемся на продаже и сервисном обслуживании профессиональных гриндеров и ленточно-шлифовальных станков. Наши специалисты имеют сертификаты производителей и опыт более 15 лет.', en: 'We sell and service professional grinders and belt sanding machines. Our specialists hold manufacturer certificates and have over 15 years of experience.' },
  'home.aboutText2': { ru: 'Гарантируем качество всех предоставляемых услуг и индивидуальный подход к каждому клиенту.', en: 'We guarantee the quality of all our services and an individual approach to every customer.' },
  'home.contactUs': { ru: 'Связаться с нами', en: 'Contact us' },

  'footer.allRights': { ru: 'Все права защищены.', en: 'All rights reserved.' },
  
  // Общие
  'common.from': { ru: 'от', en: 'from' },
  'common.rub': { ru: '₽', en: '₽' },
  'common.loading': { ru: 'Загрузка', en: 'Loading' },
  'common.required': { ru: '*', en: '*' }
}

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: string) => string
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function LanguageProvider({
  children,
  initialLanguage = 'ru',
}: {
  children: React.ReactNode
  /** Язык, определённый на сервере по cookie — чтобы не было прыжка текста RU→EN */
  initialLanguage?: Language
}) {
  const [language, setLanguage] = useState<Language>(initialLanguage)

  useEffect(() => {
    // Язык мог сохраниться только в localStorage (старые сессии) — подхватываем его
    let saved: Language | null = null
    try {
      const cookie = document.cookie
        .split('; ')
        .find((row) => row.startsWith('language='))
        ?.split('=')[1]
      const stored = localStorage.getItem('language')
      if (cookie === 'ru' || cookie === 'en') saved = cookie
      else if (stored === 'ru' || stored === 'en') saved = stored
    } catch {
      /* localStorage недоступен */
    }

    if (saved && saved !== language) {
      setLanguage(saved)
      document.documentElement.lang = saved
    }
  }, [language])

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang)
    document.documentElement.lang = lang

    // Сохраняем в cookies (для серверного рендера) и localStorage
    document.cookie = `language=${lang}; path=/; max-age=31536000; SameSite=Lax`
    try {
      localStorage.setItem('language', lang)
    } catch {
      /* ignore */
    }
  }

  const t = (key: string): string => {
    return translations[key]?.[language] || key
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return context
}
