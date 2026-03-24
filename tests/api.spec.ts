import { test, expect } from '@playwright/test'

test('Отримання списку постів через GET', async ({ request }) => {

 // Виконуємо GET запит до endpoint
 const response = await request.get('https://jsonplaceholder.typicode.com/posts/1')

 // Перевірка статусу успішності відповіді
 expect(response).toBeOK()

 // Отримання тіла відповіді у форматі JSON
 const body = await response.json()

 // Валідація даних: перевіряємо, що повернувся об'єкт із правильним ID
 expect(body).toMatchObject({
   id: 1,
   userId: 1
 })
  // Перевіряємо наприклад, що поле 'title' не порожнє і є типом string expect(typeof body.title).toBe('string')

 //Можна перевірити отримувані дані розкоментувававши рядок нижче
 //console.log(body)
})

test('Створення нового поста через POST', async ({ request }) => {
 const response = await request.post('https://jsonplaceholder.typicode.com/posts', {
   data: {
     title: 'Мій тестовий пост',
     body: 'Це зміст мого запиту',
     userId: 1
   },
   headers: {
     'Content-type': 'application/json; charset=UTF-8',
   }
 });

 // Перевірка статус-коду: 201 Created (успішне створення)
 expect(response.status()).toBe(201)


 // Отримання тіла відповіді у форматі JSON
 const body = await response.json()

 // Перевірка, що сервер повернув надіслані дані + згенерований ID
 expect(body.title).toBe('Мій тестовий пост')
 expect(body).toHaveProperty('id')

 //Можна перевірити збережені на сервері дані розкоментувававши рядок нижче
 //console.log(body)

})




/**
САМОСТІЙНЕ ВИКОНАННЯ
*/



test.describe('Самостійна робота: Тестування REST API', () => {

  // Завдання 1. Валідація отримання списку ресурсів (GET-запит)
  test('Завдання 1: Отримання масиву публікацій через GET', async ({ request }) => {
    // Надсилаємо запит до ендпоінту /posts
    const response = await request.get('https://jsonplaceholder.typicode.com/posts');

    // Перевірка 1: Статус-код має бути успішним (200-299)
    expect(response).toBeOK();

    // Отримуємо тіло відповіді
    const body = await response.json();

    // Перевірка 2: Відповідь має бути саме масивом (Array)
    expect(Array.isArray(body)).toBeTruthy();

    // Перевірка 3: Масив не повинен бути порожнім
    expect(body.length).toBeGreaterThan(0);

    //console.log(`Отримано ${body.length} публікацій.`)
  });

  // Завдання 2. Створення ресурсу з повною перевіркою полів (POST-запит)
  test('Завдання 2: Створення нової публікації через POST', async ({ request }) => {
    const postData = {
      title: 'Автоматизація Playwright',
      body: 'Детальна інструкція з тестування API',
      userId: 5
    };

    const response = await request.post('https://jsonplaceholder.typicode.com/posts', {
      data: postData
    });

    // Перевірка 1: Статус-код 201 Created (ресурс створено)
    expect(response.status()).toBe(201);

    const body = await response.json();

    // Перевірка 2: Часткова перевірка відповіді через toMatchObject
    // Переконуємося, що title та body збігаються з надісланими
    expect(body).toMatchObject({
      title: postData.title,
      body: postData.body
    });

    // Перевірка 3: Наявність автоматичного поля id
    expect(body).toHaveProperty('id');
  });

  // Завдання 3. Негативний тест: обробка помилки "Ресурс не знайдено" (GET-запит)
  test('Завдання 3: Перевірка помилки 404 для неіснуючого ресурсу', async ({ request }) => {
    // Звертаємося до ID 9999, якого не існує в базі
    const response = await request.get('https://jsonplaceholder.typicode.com/posts/9999');

    // Перевірка 1: Статус-код має бути 404 (Not Found)
    expect(response.status()).toBe(404);

    // Перевірка 2: Метод ok() має повернути false (запит неуспішний)
    expect(response.ok()).toBeFalsy();
  });

  // Завдання 4. Видалення ресурсу та перевірка ідемпотентності (DELETE-запит)
  test('Завдання 4: Видалення ресурсу та перевірка ідемпотентності', async ({ request }) => {
    // 1. Виконуємо видалення
    const response = await request.delete('https://jsonplaceholder.typicode.com/posts/1');

    // Перевірка успішності видалення (на цьому ресурсі код 200)
    expect(response.status()).toBe(200);

    // Перевірка тіла відповіді (має бути порожнім або не містити даних об'єкта)
    const body = await response.json();
    expect(Object.keys(body).length).toBe(0); // Очікуємо порожній об'єкт {}

    // 2. ДОДАТКОВО: Перевірка ідемпотентності
    // Повторний запит на видалення того самого ресурсу
    const secondResponse = await request.delete('https://jsonplaceholder.typicode.com/posts/1');
    
    // Результат має бути таким самим (статус 200), стан сервера не змінився від повторної дії
    expect(secondResponse.status()).toBe(200);
  });

});