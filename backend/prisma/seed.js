const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('123456', 10);

  const user = await prisma.user.upsert({
    where: { email: 'demo@devpulse.ru' },
    update: {},
    create: {
      email: 'demo@devpulse.ru',
      name: 'Алим Джараштиев',
      passwordHash,
      role: 'ADMIN',
    },
  });

  const categories = ['Разработка', 'Дизайн', 'Нейросети', 'Карьера'];
  for (const name of categories) {
    await prisma.category.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }

  const devCat = await prisma.category.findUnique({ where: { name: 'Разработка' } });
  const aiCat = await prisma.category.findUnique({ where: { name: 'Нейросети' } });
  const designCat = await prisma.category.findUnique({ where: { name: 'Дизайн' } });

  const postsCount = await prisma.post.count();
  if (postsCount === 0) {
    await prisma.post.createMany({
      data: [
        {
          title: 'Почему React + Zustand — лучшая связка для стартапа в 2026 году',
          content: 'Разбираем, почему громоздкий Redux постепенно уступает место лёгким стейт-менеджерам. Минимум лишнего кода, высокая скорость работы и понятная архитектура даже для новичков.\n\nZustand не требует оборачивать приложение в десятки провайдеров, работает из коробки с асинхронными запросами и идеально подходит для современных SPA-приложений.',
          authorId: user.id,
          categoryId: devCat.id,
        },
        {
          title: 'Как нейросети изменили повседневную рутину веб-разработчика',
          content: 'От генерации рутинных CRUD-эндпоинтов до автоматического написания тестов. Делимся проверенными подходами и инструментами, которые экономят до 3 часов в день.\n\nГлавное правило — не копировать код вслепую, а понимать архитектуру и использовать ИИ как опытного напарника.',
          authorId: user.id,
          categoryId: aiCat.id,
        },
        {
          title: 'Тёмная тема в интерфейсах: как сделать красиво и не испортить контраст',
          content: 'Чистый чёрный цвет (#000000) часто вызывает усталость глаз при чтении длинных текстов. Вместо него дизайнеры используют глубокие оттенки сланца и графита.\n\nТакже важно помнить про сохранение выбора пользователя в localStorage, чтобы тема не сбрасывалась при обновлении страницы.',
          authorId: user.id,
          categoryId: designCat.id,
        },
      ],
    });
  }

  console.log('База данных успешно создана и заполнена!');
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());
