# Практична робота № 6

## Тема: Валідація вхідних даних та обробка запитів у NestJS

## Варіант

Варіант 1: електроніка та гаджети. Проєкт продовжує практичну роботу № 5 (`GadgetsModule`, `OrdersModule`, `SharedModule`).

| Поле | Правила |
|---|---|
| `title` | `@IsString()`, `@IsNotEmpty()`, `@MinLength(3)`, `@MaxLength(100)` |
| `price` | `@IsNumber()`, `@IsPositive()` (`price > 0`) |
| `warrantyMonths` | `@IsInt()`, `@Min(1)`, `@Max(60)` |
| `cpu` | `@IsString()`, `@IsNotEmpty()` |
| `ramGb` | `@IsInt()`, `@Min(2)` |
| `stock` | `@IsInt()`, `@Min(0)` (потрібне модулю замовлень) |
| `description` | `@IsOptional()`, `@IsString()`, `@MaxLength(500)` |

## Структура

```text
src/
├── main.ts                                  # глобальні TrimPipe, ValidationPipe, фільтр, інтерцептор
├── app.module.ts                            # AppModule implements NestModule, HttpLoggingMiddleware для '*'
├── common/
│   ├── pipes/trim.pipe.ts                   # TrimPipe — рекурсивна санітизація рядків
│   ├── middleware/http-logger.middleware.ts # HttpLoggingMiddleware — лог METHOD URL STATUS +LATENCY
│   ├── filters/http-exception.filter.ts     # GlobalExceptionFilter — єдиний формат помилок
│   └── interceptors/timing.interceptor.ts   # TimingInterceptor — заголовок X-Response-Time
├── gadgets/
│   ├── dto/create-gadget.dto.ts             # CreateGadgetDto
│   ├── dto/update-gadget.dto.ts             # UpdateGadgetDto (усі поля @IsOptional)
│   ├── dto/query-gadgets.dto.ts             # QueryGadgetsDto (?limit=)
│   ├── gadgets.controller.ts                # GET /gadgets, GET /gadgets/:id, POST /gadgets, PATCH /gadgets/:id
│   └── gadgets.service.ts
├── orders/                                  # CreateOrderDto теж покрито валідацією
└── shared/
```

## Запуск

```bash
npm install
npm run start:dev
```

Базова адреса: `http://localhost:3000`. Сценарії перевірки: [requests.http](requests.http).

## Рівень 1. `class-validator` та глобальний `ValidationPipe`

Встановлено `class-validator` і `class-transformer`. У `main.ts`:

```typescript
app.useGlobalPipes(
  new TrimPipe(),
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
);
```

- `whitelist` — прибирає поля, не описані в DTO;
- `forbidNonWhitelisted` — замість тихого видалення повертає `400` з `property <name> should not exist`;
- `transform` — перетворює тіло на екземпляр DTO та приводить типи `@Query()` / `@Param()`.

`UpdateGadgetDto` містить ті самі правила, але кожне поле позначене `@IsOptional()`, тому `PATCH` приймає часткові оновлення.

## Рівень 2. `TrimPipe` та `HttpLoggingMiddleware`

`TrimPipe` (`src/common/pipes/trim.pipe.ts`) підключено глобально **перед** `ValidationPipe`, тому валідатор перевіряє вже очищені значення (наприклад, `"   "` не пройде `@IsNotEmpty()`). Пайп рекурсивно обходить рядки, масиви та звичайні об'єкти й повертає нову копію даних.

`HttpLoggingMiddleware` зареєстровано в `AppModule.configure()` через `consumer.apply(HttpLoggingMiddleware).forRoutes('*')`. Тривалість обчислюється в обробнику `res.on('finish')`:

```text
[HTTP] POST /gadgets 201 +11ms [::1]
```

## Рівень 3. `GlobalExceptionFilter` та `TimingInterceptor`

`GlobalExceptionFilter` (`@Catch(HttpException)`) отримує `Request`/`Response` через `host.switchToHttp()` і повертає:

```json
{
  "success": false,
  "statusCode": 400,
  "timestamp": "2026-11-27T09:17:32.398Z",
  "path": "/gadgets",
  "method": "POST",
  "error": "Bad Request",
  "message": [
    "price must be a positive number",
    "warrantyMonths must not be less than 1",
    "ramGb must not be less than 2",
    "ramGb має бути цілим числом"
  ]
}
```

`TimingInterceptor` засікає час через `performance.now()`, у `tap({ next, error })` ставить заголовок `X-Response-Time` і пише лог `[TIMING]`. Обробка гілки `error` потрібна, щоб заголовок був і у відповідях `400` від `ValidationPipe`.

## Наскрізне тестування

| Тест | Запит | Результат |
|---|---|---|
| 1. Валідний | `POST /gadgets`, `"title": "   Ноутбук Pro 16   "` | `201 Created`, `"title": "Ноутбук Pro 16"`, `X-Response-Time: 4.80ms` |
| 2. Заборонене поле | `POST /gadgets` з `"hackerField": "malicious"` | `400`, `"property hackerField should not exist"` |
| 3. Некоректні типи | `"price": -500`, `"warrantyMonths": 0`, `"ramGb": "вісім"` | `400`, уніфікована JSON-структура фільтра |
| 4. Query | `GET /gadgets?limit=5` | `"limit": 5, "limitType": "number"` |
| 4.1 | `GET /gadgets?limit=abc` | `400`, `"limit має бути цілим числом"` |
| PATCH | `PATCH /gadgets/gadget-1`, `"warrantyMonths": 61` | `400`, `"warrantyMonths must not be greater than 60"` |
| 404 | `GET /gadgets/unknown-gadget` | `404` у форматі фільтра |

Відповідь тесту 1:

```text
HTTP/1.1 201 Created
X-Response-Time: 4.80ms
Content-Type: application/json; charset=utf-8

{"id":"gadget-1795771052379","title":"Ноутбук Pro 16","slug":"noutbuk-pro-16","price":52000,"warrantyMonths":24,"cpu":"AMD Ryzen 7","ramGb":32,"stock":5}
```

### Консоль сервера

```text
[Nest] 18930  - 11/27/2026, 10:17:29 AM     LOG [RoutesResolver] GadgetsController {/gadgets}: +6ms
[Nest] 18930  - 11/27/2026, 10:17:29 AM     LOG [RouterExplorer] Mapped {/gadgets, GET} route +3ms
[Nest] 18930  - 11/27/2026, 10:17:29 AM     LOG [RouterExplorer] Mapped {/gadgets/:id, GET} route +0ms
[Nest] 18930  - 11/27/2026, 10:17:29 AM     LOG [RouterExplorer] Mapped {/gadgets, POST} route +1ms
[Nest] 18930  - 11/27/2026, 10:17:29 AM     LOG [RouterExplorer] Mapped {/gadgets/:id, PATCH} route +0ms
[Nest] 18930  - 11/27/2026, 10:17:29 AM     LOG [NestApplication] Nest application successfully started +1ms
[Nest] 18930  - 11/27/2026, 10:17:32 AM     LOG [TIMING] Маршрут POST /gadgets виконано за 4.80ms
[Nest] 18930  - 11/27/2026, 10:17:32 AM     LOG [HTTP] POST /gadgets 201 +11ms [::1]
[Nest] 18930  - 11/27/2026, 10:17:32 AM     LOG [TIMING] Маршрут POST /gadgets виконано за 1.49ms
[Nest] 18930  - 11/27/2026, 10:17:32 AM     LOG [HTTP] POST /gadgets 400 +2ms [::1]
[Nest] 18930  - 11/27/2026, 10:17:32 AM     LOG [TIMING] Маршрут POST /gadgets виконано за 0.83ms
[Nest] 18930  - 11/27/2026, 10:17:32 AM     LOG [HTTP] POST /gadgets 400 +1ms [::1]
[Nest] 18930  - 11/27/2026, 10:17:32 AM     LOG [TIMING] Маршрут PATCH /gadgets/gadget-1 виконано за 0.42ms
[Nest] 18930  - 11/27/2026, 10:17:32 AM     LOG [HTTP] PATCH /gadgets/gadget-1 400 +1ms [::1]
```

### Скриншоти

<!-- Додайте скриншоти у docs/screenshots/ -->

![Консоль сервера з логами HttpLoggingMiddleware](docs/screenshots/server-logs.png)
![Тест 1: 201 Created та X-Response-Time](docs/screenshots/test1-valid.png)
![Тест 2: forbidNonWhitelisted](docs/screenshots/test2-whitelist.png)
![Тест 3: GlobalExceptionFilter](docs/screenshots/test3-types.png)
![Тест 4: ?limit=5](docs/screenshots/test4-query.png)
