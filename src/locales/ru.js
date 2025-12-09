// Переводы для русского языка
export const ru = {
    // Общие
    common: {
        loading: "Загрузка...",
        error: "Ошибка",
        success: "Успешно",
        cancel: "Отменить",
        confirm: "Подтвердить",
        save: "Сохранить",
        delete: "Удалить",
        edit: "Редактировать",
        close: "Закрыть",
        back: "Назад",
        next: "Далее",
        search: "Поиск",
        filter: "Фильтр",
        sort: "Сортировка",
        sum: "сум",
        free: "Бесплатно",
        close: "Закрыть",
    },

    // Навигация
    nav: {
        menu: "Меню",
        cart: "Корзина",
        orders: "Заказы",
        favorites: "Избранное",
        profile: "Профиль",
    },

    // Меню
    menu: {
        title: "Меню",
        categories: "Категории",
        allCategories: "Все категории",
        search: "Поиск блюд...",
        noProducts: "Товары не найдены",
        addToCart: "Добавить",
        orderNow: "Заказать",
    },

    // Корзина
    cart: {
        title: "Ваш заказ",
        empty: "Корзина пуста",
        emptyDescription: "Добавьте товары из меню",
        itemsTotal: "Сумма заказа:",
        deliveryCost: "Стоимость доставки:",
        total: "Итого:",
        checkout: "Оформить заказ",
        items: "тов.",
        loading: "Загрузка корзины...",
        itemsInCart: "Товары в корзине",
        emptyCheckout: "Корзина пуста. Добавьте товары перед оформлением заказа.",
    },

    // Оформление заказа
    checkout: {
        title: "Оформление заказа",
        yourOrder: "Ваш заказ",
        deliveryMethod: "Способ получения",
        pickup: "Самовывоз",
        delivery: "Доставка",
        pickupPoint: "Пункт самовывоза",
        deliveryAddress: "Адрес доставки",
        searchAddress: "Введите адрес...",
        detectLocation: "Определить моё местоположение",
        paymentMethod: "Способ оплаты",
        cash: "Наличными курьеру",
        card: "Картой курьеру",
        online: "Онлайн оплата",
        promoCode: "Промокод",
        enterPromoCode: "Введите промокод",
        apply: "Применить",
        comment: "Комментарий к заказу",
        commentPlaceholder: "Например: не звонить в дверь",
        placeOrder: "Оформить заказ",
        selectPickupPoint: "Выберите пункт самовывоза",
        selectAddress: "Укажите адрес доставки",
        outOfZone: "К сожалению, доставка за пределы Джизакской области не осуществляется",
        quantity: "шт",
        quantityLabel: "Количество:",
        savedAddresses: "Сохраненные адреса",
        addNewAddress: "Добавить новый адрес",
        backToSaved: "Назад к сохраненным адресам",
        preparingPayment: "Подготовка платежа...",
        processing: "Оформление...",
        cashOnDelivery: "Наличные при получении",
        cashDescription: "Оплата наличными курьеру или в пункте выдачи",
        cardOnDelivery: "Картой курьеру",
        cardDescription: "Оплата банковской картой при получении",
        onlinePayment: "Онлайн оплата (Click)",
        onlineDescription: "Безопасная оплата через Click платёжную систему",
        waitPayment: "Дождитесь завершения платежа",
        pleaseSelectAddress: "Пожалуйста, укажите адрес доставки",
    },

    // Тип заказа
    orderType: {
        title: "Тип заказа",
        deliveryDesc: "Привезём к вам",
        pickupDesc: "Заберите сами",
    },

    // Боковое меню
    sideMenu: {
        menu: "Меню",
        promotions: "Акции",
        branches: "Филиалы",
        vacancies: "Вакансии",
        mobileApp: "Мобильное приложение",
    },

    // Заказы
    orders: {
        title: "Мои заказы",
        active: "Активные заказы",
        history: "История заказов",
        noOrders: "У вас пока нет заказов",
        orderNumber: "Заказ",
        status: {
            pending: "Готовится",
            preparing: "Готовится",
            delivering: "Доставляется",
            delivered: "Доставлен",
            completed: "Завершен",
            cancelled: "Отменен",
        },
        estimatedTime: "Время ожидания:",
        cancelOrder: "Отменить заказ",
        repeatOrder: "Повторить заказ",
        viewDetails: "Подробнее",
        restaurant: "Ресторан",
        client: "Клиент",
        openInYandex: "Открыть в Яндекс",
        openInGoogle: "Открыть в Google",
        ordersCount: "Заказов",
        favoritesCount: "Избранное",
        activeTab: "Активные",
        historyTab: "История",
        noActiveOrders: "Нет активных заказов",
        noActiveOrdersDesc: "Закажите что-нибудь вкусное!",
        noOrdersHistory: "История заказов пуста",
        noOrdersHistoryDesc: "Здесь будут ваши завершённые заказы",
        canceling: "Отмена...",
        confirmCancel: "Вы уверены, что хотите отменить заказ?",
        cancelError: "Ошибка при отмене заказа",
        successPickup: "Заказ успешно оформлен. Вы можете забрать его в пункте самовывоза.",
        successDelivery: "Заказ успешно оформлен. Курьер доставит ваш заказ по указанному адресу.",
        canceledByUser: "Отмена пользователем",
        cancelRequestSent: "Запрос на отмену отправлен",
    },

    // Избранное
    favorites: {
        title: "Избранное",
        empty: "Нет избранных товаров",
        emptyDescription: "Добавьте товары в избранное",
    },

    // Профиль
    profile: {
        title: "Профиль",
        myAddresses: "Мои адреса",
        language: "Язык",
        theme: "Тема",
        light: "Светлая",
        dark: "Темная",
        notifications: "Уведомления",
        about: "О приложении",
        support: "Поддержка",
        logout: "Выйти",
        callUs: "Звоните нам",
        loading: "Загрузка профиля...",
        loadError: "Ошибка загрузки данных",
    },

    // Адреса
    addresses: {
        title: "Мои адреса",
        add: "Добавить адрес",
        edit: "Редактировать",
        delete: "Удалить",
        setDefault: "Сделать основным",
        default: "Основной",
        home: "Дом",
        work: "Работа",
        other: "Другое",
        noAddresses: "Нет сохраненных адресов",
    },

    // Продукт
    product: {
        description: "Описание",
        ingredients: "Состав",
        weight: "Вес",
        calories: "Калории",
        preparationTime: "Свежее приготовление",
        preparationTimeValue: "15-25 минут",
        addToCart: "Добавить в корзину",
        orderNow: "Оформить заказ",
    },

    // Акции
    promotions: {
        sale: "АКЦИЯ",
        discount: "Скидка",
        off: "скидка",
    },

    // Уведомления
    notifications: {
        title: "Уведомления",
        empty: "Нет уведомлений",
        orderPlaced: "Заказ оформлен",
        orderPreparing: "Заказ готовится",
        orderDelivering: "Заказ в пути",
        orderDelivered: "Заказ доставлен",
        promoApplied: "Промокод применен",
        promoInvalid: "Промокод недействителен",
        emptyDescription: "Здесь будут появляться новости и акции",
        count: "уведомление",
        countPlural: "уведомлений",
        today: "Сегодня",
        yesterday: "Вчера",
        daysAgo: "дн. назад",
    },

    // Ошибки
    errors: {
        networkError: "Ошибка сети. Проверьте подключение к интернету",
        serverError: "Ошибка сервера. Попробуйте позже",
        notFound: "Не найдено",
        unauthorized: "Необходима авторизация",
        loadingError: "Ошибка загрузки",
        error: "Ошибка",
        noCart: "Нет корзины",
        checkoutError: "Ошибка при оформлении заказа",
        cancelItemError: "Ошибка при отказе от товара",
        validationError: "Проверьте правильность заполнения полей",
        unknownError: "Произошла неизвестная ошибка",
    },

    // Дни недели
    days: {
        monday: "Понедельник",
        tuesday: "Вторник",
        wednesday: "Среда",
        thursday: "Четверг",
        friday: "Пятница",
        saturday: "Суббота",
        sunday: "Воскресенье",
    },

    // Месяцы
    months: {
        january: "Январь",
        february: "Февраль",
        march: "Март",
        april: "Апрель",
        may: "Май",
        june: "Июнь",
        july: "Июль",
        august: "Август",
        september: "Сентябрь",
        october: "Октябрь",
        november: "Ноябрь",
        december: "Декабрь",
    },
};
