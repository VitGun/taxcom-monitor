 

 

Личный кабинет пользователя ККТ 

**Такском-Касса **

подсистема 

**Такском API **

версия 2.15 

Техническое описание 

 

 

 

 

![](data:image/jpeg;base64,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)

 

ООО «Такском» 

Москва 

	2024 	 

**Оглавление **

[1**  **История изменений	4 ](#_Toc197516)

[2**  **Общие сведения	8 ](#_Toc197517)

[2.1**  **Перечень методов	8 ](#_Toc197518)

[2.2**  **Права доступа	10 ](#_Toc197519)

[2.3**  **Сценарии использования API	12 ](#_Toc197520)

[2.3.1  Мониторинг работы ККТ и анализ возможных проблем	12 ](#_Toc197521)

[2.3.2  Сверка документов с данными собственных систем	12 ](#_Toc197522)

[2.3.3 Регистрация ККТ в ФНС	13 ](#_Toc197523)

[2.4** **Развитие API	13 ](#_Toc197524)

[3**  **Базовые методы	13 ](#_Toc197525)

[3.1**  **Аутентификация и авторизация	13 ](#_Toc197526)

[3.1.1  Сертификат	13 ](#_Toc197527)

[3.1.2  Логин и пароль	14 ](#_Toc197528)

[3.1.3  OAuth	15 ](#_Toc197529)

[3.2**  **Личные кабинеты	17 ](#_Toc197530)

[3.3**  **Подразделения	18 ](#_Toc197531)

[3.3.1  Список подразделений ЛК	18 ](#_Toc197532)

[3.3.2  Сводные данные по подразделению	19 ](#_Toc197533)

[3.4**  **Торговые точки	19 ](#_Toc197534)

[3.4.1  Список торговых точек	19 ](#_Toc197535)

[3.4.2  Сводные данные по торговой точке	21 ](#_Toc197536)

[3.5**  **ККТ	21 ](#_Toc197537)

[3.5.1  Список ККТ по торговой точке	21 ](#_Toc197538)

[3.5.2  Список фискальных накопителей по ККТ	23 ](#_Toc197539)

[3.5.3  Сводные данные по ККТ	24 ](#_Toc197540)

[3.6**  **Смены	25 ](#_Toc197541)

[3.6.1  Список смен за период по ККТ	25 ](#_Toc197542)

[3.6.2  Сводные данные по смене	26 ](#_Toc197543)

[3.7**  **Документы	29 ](#_Toc197544)

[3.7.1  Список документов по смене	29 ](#_Toc197545)

[3.7.2  Данные документа	31 ](#_Toc197546)

[3.7.3  Ссылка на документ	32 ](#_Toc197547)

[3.7.4  Печать документа	32 ](#_Toc197548)

[3.7.5  Получение списка отчетов о регистрации и перерегистрации	33 ](#_Toc197549)

[3.8**  **Регистрация (перерегистрация) ККТ в ФНС	34 ](#_Toc197550)

[3.8.1  Создание черновика заявления на регистрацию ККТ в ФНС	34 ](#_Toc197551)

[3.8.2  Создание черновика заявления на перерегистрацию ККТ в ФНС	36 ](#_Toc197552)

[3.8.3  Получение заявления на регистрацию/перерегистрацию ККТ в ФНС	38 ](#_Toc197553)

[3.8.4  Получение отчета о регистрации ККТ	39 ](#_Toc197554)

[3.8.5  Отправка заявления о регистрации/перерегистрации ККТ в ФНС	39 ](#_Toc197555)

[3.8.6  Отправка отчета о регистрации ККТ в ФНС	40 ](#_Toc197556)

[3.8.7  Получение статуса заявки	41 ](#_Toc197557)

[3.8.8  Получение присвоенного номера РНМ	42 ](#_Toc197558)

[3.8.9  Получение карточки регистрации ККТ	42 ](#_Toc197559)

[3.8.10 Получение списка моделей ККТ	43 ](#_Toc197560)

[3.8.11 Получение списка моделей ФН	43 ](#_Toc197561)

[3.8.12  Получение информации о ФН из реестра ФНС	44 ](#_Toc197562)

[3.8.13  Получение информации о ККТ из реестра ФНС по заводскому номеру	44 ](#_Toc197563)

[3.8.14  Получение информации о ККТ из реестра ФНС по регистрационному номеру	44 ](#_Toc197564)

[3.9**  **Снятие с учета ККТ в ФНС	46 ](#_Toc197565)

[3.9.1  Создание черновика заявления на снятие ККТ с учета в ФНС	46 ](#_Toc197566)

[3.10**  **Подключение  ККТ  через  подтверждение  полученных  «Отчетов  о 	](#_Toc197567)

[регистрации/перерегистрации»	47 ](#_Toc197568)

[3.10.1  Список доступных «Отчетов о регистрации/перерегистрации»	47 ](#_Toc197569)

[3.10.2  Подтверждение полученных «Отчетов о регистрации/перерегистрации»	48 ](#_Toc197570)

[3.11**  **Отчеты	50 ](#_Toc197571)

[3.11.1  Список смен за период	50 ](#_Toc197572)

[3.11.2 Список ККТ с фильтрацией	59 ](#_Toc197573)

[3.11.3 Мониторинг показателей ККТ (Dashboard)	61 ](#_Toc197574)

[4** **Дополнительные методы	63 ](#_Toc197575)

[4.1**  **Новые документы	63 ](#_Toc197576)

[5**  **Обработка ошибок	64 ](#_Toc197577)

[6**  **Адреса серверов	65 ](#_Toc197578)


1 История изменений 

| **Дата ** | **Версия ** | **Основные изменения ** |
| - | - | - |
| 06.11.2024  | 2.15  | Добавлен метод:    	«Получение списка отчетов о регистрации и перерегистрации»  |
| 06.06.2024  | 2.14  | Добавлены методы:  - «Получение информации о ФН из реестра ФНС»;  - «Получение информации о ККТ из реестра ФНС по заводскому номеру»  - «Получение информации о ККТ из реестра ФНС по регистрационному номеру»  Исправлено описание метода «Новые документы»: документы возвращаются за последние 10 суток.  |
| 19.05.2022  | 2.13  | Добавлены методы:  - «Получение списка моделей ККТ»;  - «Получение списка моделей ФН»  |
| 12.05.2022  | 2.12  | Изменен тип параметра «ffdNumber» для методов создания заявлений на регистрацию и перерегистрацию с типа integer на тип string.  |
| 18.02.2022  | 2.11  | Переработан метод «Создание черновика заявления на регистрацию ККТ в ФНС»:  - Добавлено поле «Код налогового органа»  - Объект «Адрес места установки ККТ» стал обязательным  Добавлено описание метода «Создание черновика заявления на перерегистрацию ККТ в ФНС».  |
| 03.02.2022  | 2.10  | В схему ответа метода «Список документов по смене» (DocumentList) добавлено 3 новых поля:  - Сумма по чеку (БСО) предоплатой (копейки),  - Сумма по чеку (БСО) постоплатой (копейки),  	Сумма по чеку (БСО) встречным предоставлением (копейки).  |
| 23.12.2021  | 2.9  | Переработано описание сценария регистрации ККТ в ФНС.  Добавлены методы:   	«Получение заявления на регистрацию/перерегистрацию ККТ в ФНС», предназначенный для получения xml-заявления в  |


|  |  | формате base64 по созданному черновику заявки;  - «Получение отчета о регистрации ККТ», предназначенный для получения xml-документа  отчета о регистрации ККТ;  - «Отправка заявления о регистрации/перерегистрации ККТ в ФНС», предназначенный для отправки заявления о регистрации/перерегистрации ККТ по base64 заявлению и base64 открепленной подписи этого документа нужным сертификатом;  - «Отправка отчета о регистрации ККТ в ФНС», предназначенный для отправки отчета о регистрации ККТ по base64 заявлению и base64 открепленной подписи этого документа нужным сертификатом;  - «Получение статуса заявки», предназначенный для получения статуса заявки и выявления причин отказа от ФНС в случае ошибочной обработки документа на стороне ФНС;  - «Получение присвоенного номера РНМ», предназначенный для получения РНМ в случае его присвоения ККТ ФНС;  - «Получение карточки регистрации ККТ», предназначенный для получения карточки регистрации ККТ после завершения процесса регистрации ККТ в ФНС.  |
| - | - | - |
| 27.01.2020  | 2.8  | Добавлены методы:  - «Список смен за период», предназначенный для получения информации о сменах, которые были открыты/закрыты в выбранном периоде;  - «Список ККТ с фильтрацией», предназначенный для получения списка ККТ с учетом фильтров;  - «Мониторинг показателей ККТ (Dashboard)», предназначенный для получения информации о количестве ККТ, имеющих различные проблемы в работе.  |
| 08.08.2019  | 2.7  | Добавлен метод  «Печать документа» (PrintDocument), предназначенный для печати документов в форматах HTML и PDF.  |
| 10.04.2019  | 2.6  | В схему ответа метода «Сводные данные по смене» (ShiftInfo) добавлено 24 новых поля. По 6 типов НДС для каждого из 4-х видов чека:  - Сумма продаж/возвратов по чеку с НДС по ставке 0% (приход; копейки),  - Сумма продаж/возвратов по чеку без НДС (приход; копейки),  - Сумма продаж/возвратов по чеку с НДС по расч. ставке 10/110 (приход; копейки),  |


|  |  | - Сумма продаж/возвратов по чеку с НДС по расч. ставке 20/120 (приход; копейки),  - Сумма продаж/возвратов по чеку с НДС по расч. ставке 10/110 (приход; копейки),  - Сумма продаж/возвратов по чеку с НДС по расч. ставке 20/120 (приход; копейки),  - Сумма продаж/возвратов по чеку с НДС по ставке 0%  (возврат прихода; копейки),  - Сумма продаж/возвратов по чеку без НДС (возврат прихода; копейки),  - Сумма продаж/возвратов по чеку с НДС по ставке 10% (возврат прихода; копейки),  - Сумма продаж/возвратов по чеку с НДС по ставке 20%  (возврат прихода; копейки),  - Сумма продаж/возвратов по чеку с НДС по расч. ставке 10/110 (возврат прихода; копейки),  - Сумма продаж/возвратов по чеку с НДС по расч. ставке  20/120 (возврат прихода; копейки),  - Сумма продаж/возвратов по чеку с НДС по ставке 0% (расход; копейки),  - Сумма продаж/возвратов по чеку без НДС (расход; копейки),  - Сумма продаж/возвратов по чеку с НДС по ставке 10% (расход; копейки),  - Сумма продаж/возвратов по чеку с НДС по ставке 20% (расход; копейки),  - Сумма продаж/возвратов по чеку с НДС по расч. ставке 10/110 (расход; копейки),  - Сумма продаж/возвратов по чеку с НДС по расч. ставке 20/120 (расход; копейки),  - Сумма продаж/возвратов по чеку с НДС по ставке 0%  (возврат расхода; копейки),  - Сумма продаж/возвратов по чеку без НДС (возврат расхода; копейки),  - Сумма продаж/возвратов по чеку с НДС по ставке 10% (возврат расхода; копейки),  - Сумма продаж/возвратов по чеку с НДС по ставке 20%  (возврат расхода; копейки),  - Сумма продаж/возвратов по чеку с НДС по расч. ставке 10/110 (возврат расхода; копейки),  - Сумма продаж/возвратов по чеку с НДС по расч. ставке 20/120 (возврат расхода; копейки).  |
| - | - | - |
| 13.12.2018  | 2.5  | В связи с переходом с 01.01.2019 на ставку НДС 20% в методы «Сводные данные по смене» (ShiftInfo) и «Список документов по смене» (DocumentList) добавлены соответствующие поля:  «Сводные данные по смене»:  	 	Сумма НДС чека по ставке 20% (приход; копейки),  |


|  |  | - Сумма НДС чека по расч. ставке 20/120 (приход; копейки),  - Сумма НДС чека по ставке 20% (возврат прихода; копейки),  - Сумма НДС чека по расч. ставке 20/120 (возврат прихода; копейки),  - Сумма НДС чека по ставке 20% (коррекция прихода; копейки),  - Сумма НДС чека по расч. ставке 20/120 (коррекция прихода; копейки),  - Сумма НДС чека по ставке 20% (расход; копейки),  - Сумма НДС чека по расч. ставке 20/120 (расход; копейки),  - Сумма НДС чека по ставке 20% (возврат расхода; копейки),  - Сумма НДС чека по расч. ставке 20/120 (возврат расхода; копейки),  - Сумма НДС чека по ставке 20% (коррекция расхода; копейки),  - Сумма НДС чека по расч. ставке 20/120 (коррекция расхода; копейки).  «Список документов по смене»:  - НДС 20% (копейки),  - НДС 20/120 (копейки).  |
| - | - | - |
| 08.06.2018  | 2.4  | В раздел «ККТ» добавлен метод «Список фискальных накопителей по ККТ» (FnHistory), предназначенный для получения списка номеров фискальных накопителей, которые использовались (используются) в конкретной ККТ.  |
| 02.04.2018  | 2.3  | В раздел «Базовые методы» - «Регистрация (перерегистрация) ККТ в ФНС» добавлены методы:  a. «Список доступных Отчетов о регистрации/перерегистрации» (DraftList), предназначенный для получения списка Отчетов о регистрации/перерегистрации;  b. «Подтверждение полученных Отчетов о регистрации/перерегистрации» (DraftAccept), предназначенный для массового подтверждения полученных Отчетов о регистрации/перерегистрации.  |
| 13.10.2017  | 2.2  | В раздел «Базовые методы» добавлен метод «Личные кабинеты» (AccountList), предназначенный для получения списка личных кабинетов, к которым имеет доступ авторизованный пользователь API.  |
| 15.09.2017  | 2.1  | Добавлен раздел «Дополнительные методы» для методов, доступ к которым предоставляется по отдельному запросу.  В раздел «Дополнительные методы» добавлен метод «Новые  |
|  |  | документы» (NewDocuments), который предназначен для периодического получения всех новых фискальных документов. Добавлен пример ответа для метода «Данные документа»  (DocumentInfo).  |

2 Общие сведения 

API сервиса Такском-Касса предназначен для взаимодействия с личным кабинетом пользователя ККТ и решает задачи обмена данными с внешними системами, а также автоматизации рутинных и чувствительных к ошибкам процессов, таких как регистрация ККТ в ФНС. 

API включает набор методов для работы с различными объектами сервиса Такском-Касса и учитывает права доступа того сотрудника, от лица которого производятся запросы. 

  2.1 Перечень методов 

| **№ ** | **Название ** | **Примечание ** |
| - | - | - |
| 1.  | Аутентификация и авторизация  | Варианты:  - Сертификат  - Логин и пароль  - OAuth  |
| 2.  | Список подразделений ЛК  | Необходим маркер временного доступа  |
| 3.  | Сводные данные по подразделению  | Необходим маркер временного доступа  |
| 4.  | Список торговых точек по подразделению  | Необходим маркер временного доступа  |
| 5.  | Сводные данные по торговой точке  | Необходим маркер временного доступа  |
| 6.  | Список ККТ по торговой точке  | Необходим маркер временного доступа  |
| 7.  | Сводные данные по ККТ  | Необходим маркер временного доступа  |
| 8.  | Список смен за период по ККТ  | Необходим маркер временного доступа  |
| 9.  | Сводные данные по смене  | Необходим маркер временного доступа  |
| 10.  | Список документов по смене  | Необходим маркер временного доступа  |
| 11.  | Данные документа  | Необходим маркер временного доступа  |
| 12.  | Создание черновика заявления на регистрацию ККТ в ФНС  | Необходим маркер временного доступа  |
| 13.  | Получение заявлений и отчетов для процесса регистрации ККТ в ФНС  | Необходим маркер временного доступа  |
| 14.  | Отправка заявлений и отчетов для регистрации ККТ в ФНС  | Необходим маркер временного доступа  |

Для использования большинства методов API необходимо пройти авторизацию и получить маркер временного доступа, используя один из доступных вариантов: 

 используя сертификат, прикрепленный к сотруднику в личном кабинете Такском-Кассы;  используя логин и пароль сотрудника;  используя OAuth. 

Для всех указанных выше методов авторизации дополнительно необходимо указывать ИД интегратора, который предоставляет компания Такском по запросу. 

Исключением является методы «Создание черновика заявления на регистрацию ККТ в ФНС» и «Получение результатов регистрации ККТ в ФНС». Данные методы можно вызывать, как используя маркер временного доступа, так и напрямую, используя интеграционный маркер, полученный в личном кабинете Такском-Кассы, и ИД интегратора. 

Методы «Получение списка моделей ККТ», «Получение списка моделей ФН», «Получение информации о ФН из реестра ФНС», «Получение информации о ККТ из реестра ФНС по заводскому номеру», «Получение информации о ККТ из реестра ФНС по регистрационному номеру» авторизации не требуют. 

 

  2.2 Права доступа 

Права доступа к методам API определяются правами доступа сотрудника в Такском-Кассе, от лица которого производятся запросы. Соответствие прав доступа сотрудника с методами API приведено в таблице ниже. 

| **№ ** | **Метод ** | **Права доступа ** |
| - | - | :-: |
|  |  | **Админ ** | **Доступ к API ** | **Мониторинг ** | **Аналитика ** | **Управление ** | **Просмотр ФД ** |
| 1.   | Аутентификация и авторизация  | +  | +  |   |   |   |   |
| 2.   | Список подразделений ЛК  | +  |   | +  | +  | +  |   |
| 3.   | Сводные данные по подразделению  | +  |   | +  |   |   |   |
| 4.   | Список 	торговых 	точек 	по  подразделению  | +  |   | +  | +  | +  |   |
| 5.   | Сводные данные по торговой точке  | +  |   | +  |   |   |   |
| 6.   | Список ККТ по торговой точке  | +  |   | +  | +  | +  |   |
| 7.   | Сводные данные по ККТ  | +  |   | +  |   |   |   |
| 8.   | Список смен за период по ККТ  | +  |   | +  | +  | +  |   |
| 9.   | Сводные данные по смене  | +  |   |   | +  |   |   |
| 10.   | Список документов по смене  | +  |   | +  | +  |   | +  |
| 11.   | Данные документа  | +  |   |   |   |   | +  |
| 12.   | Ссылка на документ  | +  |   |   |   |   | +  |
| 13.   | Создание черновика заявления на регистрацию ККТ в ФНС  | +  |   |   |   | +  |   |
| 14.   | Получение результатов регистрации ККТ в ФНС  | +  |   |   |   | +  |   |
| 15.   | Создание черновика заявления на перегистрацию ККТ в ФНС  | +  |   |   |   | +  |   |
| 16.   | Получение 	результатов  перегистрации ККТ в ФНС  | +  |   |   |   | +  |   |
| 17.   | Получение карточки регистрации ККТ  | +  |   |   |   | +  |   |
| 18.   | Создание черновика заявления на снятие ККТ с учета в ФНС  | +  |   |   |   | +  |   |
| 19.   | Новые документы  | +  |   |   |   |   | +  |
| 20.   | Список отчетов о регистрации и перерегистрации  | +  |   |   |   |   | +  |

Права доступа сотрудника «Отчеты» и «Уполномоченный представитель» не используются в API и, соответственно, никак не влияют на доступные методы.

  2.3 Сценарии использования API 

Ниже представлено описание сценариев работы с API, предлагаемых компанией Такском: 

 	Мониторинг работы ККТ и анализ возможных проблем;  	Сверка документов с данными собственных систем;  	Регистрация ККТ в ФНС. 

***Примечание***. Возможные и другие сценарии использования, но API **не предназначен** для полной выгрузки фискальных документов и не будет поддерживать данный сценарий работы. 

      2.3.1 Мониторинг работы ККТ и анализ возможных проблем 

Сценарий включает следующие шаги: 

1. Произвести авторизацию любым из доступных вариантов и получить маркер временного доступа. 

2. Вызвать метод «Список подразделений ЛК». Если существует какая-либо проблема одной или нескольких торговых точках подразделения, то это отразиться в поле «Признак наличия проблемы». 

3. Вызвать метод «Сводные данные по подразделению» для проблемного подразделения. В ответе будет отражена детальная информация по подразделению, в том числе какого рода проблемы существуют и у какого количества ККТ. 

4. Вызвать метод «Список торговых точек по подразделению» для проблемного подразделения. Также как для списка подразделений, данный метод возвращает «Признак наличия проблемы» для каждой торговой точки. 

5. Вызвать метод «Сводные данные по торговой точке» для проблемной торговой точки. Также как для подразделения, метод вернет детальную информацию по торговой точке. 

6. Вызвать метод «Список ККТ по торговой точке» для проблемной торговой точки. «Признак наличия проблемы» позволяет выявить проблемные ККТ из общего списка. 

7. Вызвать метод «Сводные данные по ККТ». Сведения в ответе позволят выявить причину проблемы, например: заканчивается срок действия фискального накопителя или ККТ не передавала документы в течение продолжительного периода времени. 

8. При необходимости можно также использовать методы для работы со сменами и фискальными документами, если требуются более детальный анализ. 

      2.3.2 Сверка документов с данными собственных систем 

Сценарий включает следующие шаги: 

1. Произвести авторизацию любым из доступных вариантов и получить маркер временного доступа. 

2. Вызвать метод «Список смен за период по ККТ» для ККТ, по данным которой необходима сверка. Метод вернет смены с количеством чеков, что позволяет выявить возможные расхождения. 

3. Вызвать метод «Сводные данные по смене» для смены, в которой возможны расхождения или требуется более детальная информация, в том числе суммы, средний чек и т.д. 

4. Вызвать метод «Список документов по смене», в которой существуют расхождения, и требуется выявить конкретные проблемные документы. 

5. Вызвать метод «Данные документа» для получения полных данных по проблемному документу. 

      2.3.3 Регистрация ККТ в ФНС 

Сценарий включает следующие шаги: 

1. Вызвать метод «Создание черновика заявления на регистрацию ККТ в ФНС» для каждой ККТ, которую необходимо зарегистрировать. 

2. Получить xml-документ в формате base64 заявления на регистрацию ККТ  с помощью метода «Получение base64 xml-документа для отправки заявления на регистрацию/перерегистрацию ККТ в ФНС». 

3. Самостоятельно подписать полученный base64 документ открепленной подписью с помощью соответствующего сертификата. 

4. Отправить заявление на регистрацию ККТ в ФНС. 

5. Мониторить статус заявки с помощью метода получения статуса. В случае ошибки,  переотправить заявление с корректными данными. В случае успешного ответа от ФНС, ККТ будет присвоен РНМ. 

6. Получить xml-документ в формате base64 отчета о регистрации ККТ. 

7. Самостоятельно подписать полученный base64 документ открепленной подписью с помощью соответствующего сертификата. 

8. Отправить отчет о регистрации ККТ в ФНС. 

9. Дождаться успешного ответа от ФНС и получить карточку регистрации ККТ. 

10. После получения карточки регистрации ККТ войти в личный кабинет Такском-Кассы и подключить ККТ в системе. 

    2.4 Развитие API 

Компания Такском планирует и дальше развивать API Такском-Кассы, добавляя новые методы и, при необходимости, расширяя возможности существующих. 

Конкретные доработки и их приоритеты определяются, прежде всего, потребностями пользователей сервиса. В связи с этим, новые пожелания и замечания к существующей функциональности всегда приветствуются. Каждое предложения тщательно рассматривается и во многих случаях превращается в новые возможности для всех пользователей сервиса Такском-Касса. 

3 Базовые методы 

Все базовые методы доступны пользователям, которые получили Integrator-ID, а также имеют достаточный уровень прав доступа, предоставленный в личном кабинете Такском-Кассы. 

  3.1 Аутентификация и авторизация 

      3.1.1 Сертификат 

Метод получает x.509 ([http://tools.ietf.org/html/rfc5280)](http://tools.ietf.org/html/rfc5280) сертификат ключа ЭП и возвращает маркер временного доступа в JSON ответе. Этот маркер зашифрован, его следует расшифровать с помощью личного ключа ЭП, сертификат которого был использован при вызове метода. 

Этот маркер следует записывать в обязательное поле **Session-Token** заголовка HTTP-запроса при вызове других методов API Такском-Кассы. 

Время действия маркера составляет 5 минут, считая от момента его получения или последнего использования в запросе. При использовании в запросе просроченного маркера доступа будет получен код HTTP ошибки 401. 

При вызове метода новый маркер доступа не создаётся, если не закончился срок действия предыдущего маркера. 

**HTTP-запрос: **HTTP-Method: POST 

| **Адрес запроса (URI) ** |
| - |
| https://\<server\>.taxcom.ru/API/v2/CertificateLogin  |
| **Заголовок запроса ** |
| Integrator-ID  | ИД интегратора  |
| Content-Type  | application/json  |
| **Тело запроса ** |
| CertificateLogin\_Request.jsonscheme (Приложение №1)  |

**HTTP-ответ: **

JSON ответ с зашифрованным маркером временного доступа. Формат ответа описывается схемой «CertificateLogin\_Response.jsonscheme» (Приложение №1). 

      3.1.2 Логин и пароль 

Метод возвращает маркер временного доступа и информацию по пользователю. 

Этот маркер следует записывать в обязательное поле **Session**-**Token** заголовка HTTP-запроса при вызове других методов API Такском-Кассы. 

Время действия маркера составляет 5 минут, считая от момента его получения или последнего использования в запросе. При использовании в запросе просроченного маркера доступа будет получен код HTTP ошибки 401. 

При вызове метода новый маркер доступа не создаётся, если не закончился срок действия предыдущего маркера. 

**HTTP-запрос: **

HTTP-Method: POST 

| **Адрес запроса (URI) ** |
| - |
| https://\<server\>.taxcom.ru/API/v2/Login  |
| **Заголовок запроса ** |
| Integrator-ID  | ИД интегратора  |
| Content-Type  | application/json  |
| **Тело запроса ** |
| Login\_Request.jsonscheme (Приложение №1)  |

**HTTP-ответ: **

JSON 	ответ 	с 	маркером 	временного 	доступа. 	Формат 	ответа 	описывается 	схемой «Login\_Response.jsonscheme» (Приложение №1). 

      3.1.3 OAuth 

В рамках сервиса также реализован авторизационный гейт на базе протокола OAuth 2.0. 

Для начала работы с OAuth необходимо зарегистрировать приложение на стороне личного кабинета Такском-Касса и прописать ему права на доступ к авторизации с помощью OAuth. На данный момент эта 	операция 	производится 	вручную, 	по 	запросу 	интегратора. 	Необходимо 	связаться 	с разработчиками компании Такском и сообщить о своем желании использовать OAuth для авторизации в API. 

Авторизация через авторизационный гейт OAuth происходит в два этапа. 

1. Ссылка для пользователя для прохождения авторизации через OAuth: 

**HTTP-запрос: **

HTTP-Method: GET 

| **Адрес запроса (URI) ** |
| - |
| https://auth-\<server\>.taxcom.ru/core/connect/authorize  |
| **Параметры запроса ** |
| client\_id  | Публичный идентификатор внешнего приложения, полученный при регистрации  |
| response\_type  | Тип ответа, поддерживается значение «code»   |
| scope  | Набор прав доступа, требуемых приложению для работы. На данный момент реализуется единственное право – «api»  |
| redirect\_url  | Адрес, на который будет совершено перенаправление после авторизации и подтверждения прав приложения пользователем  |

После перехода по ссылке абонент проходит авторизацию на сервисе и подтверждает полномочия приложения интегратора на доступ к его данным. 

![](data:image/jpeg;base64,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60nOtJzrSc60nOtJzrSc60h1JMl0H4/B4e6+Cb1nLG2n7zg8PdfBN6zljbT95weHuvgm9Zyxtp+84PD3XwTes5Y20/ecHh7r4JvWcsbafvODw918E3rOWNtP3nB4e6+Cb1nLG2n7zg8PdfBN6zljbT95weHuvgm9Zyxtp+84PD3XwTes5Y20/ecHh7r4JvWcsbafvODw918E3rOWNtP3nB4e6+Cb1nLG2n7zg8PdfBN6zljbT95weHuvgm9Zyxtp+84PD3XwTes5Y20/ecHh7r4JvWcsbafvODw918E3rOULAHFHQxb77i333FvvuLffcW++4t99xb77i333FvvuLffcW++4t99xb77i333FvvuLffcW++4t99xb77i333FvvuLffcW++4t99xb77i333FvvuLffcW++4t99xb77i333FvvuLffcW++4t99xb77i333FvvuLffcW++4t99xb77i333FvvuLffcW++4t99xb77i333FvvuLffcW++4t99xb77i333FvvuLffcW++4t99xb77i333FvvuLffcW++4t99xb77i333FvvuLffcW++4t99xb77i333FvvuLffcW++4t99xb77i333FvvuLffcW++4t99xb77i333FvvuLffcW++4t99xb77i333FvvuLffcW++4t99xb77i333FvvuLffcW++4t99xb77i333FvvuLffcW++4t99xb77i333FvvuLffcW++4t99xb77i333FvvuLffcW++4t99zMA9gvD3XwTes5Y20/ecHh7r4JvWcsbafmnHHHHHHHHHH4OOP8AI4PD3XwTes5Y208DoKkRUW5nANZwDWEXFawE85wDWGDBQEeSZ7YAQZitRCSbDK7u0yQYIWV7wiQdxVsm7/wVA00Pkegwm2E24m3E34gNgA4kQhKLcqQiKPsTfib8Sk6GdIQgSzYzfib8Tfib8R0iAA7+AevKqZPjtsawyoHhs444hDFiRBYD/FttttttttsVVJNEIMKVuAwga5DBJBmIsZvnFRgxJj7jMI4CXzKmOQHrN85vnN85vnN85h/eX8wwDlCesesdN38x2VkS1m8csLu/WBNiBsZaIx/IYPD3XwTes5Y208CAbhwQEDHwFgdigUYnD7R3NkCQonswpEdXwRVRfKgdfmI5xOGPLpCW7c4j1OA6wZK0bV/B77LhFJDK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DBU91DS8/9oADAMBAAIAAwAAABDjjDDDDDDDDDDTDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDCBzxBQQRgAgTKgNowYggAAsEgCwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADDDDBCDBDDACSHJABCABCEBAAAywwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwgCgACwCBgD/PDvXojTwrDTrTzmX4SwQwg4YAwgZwogwwwQAQAQAxARyg8CWqgAQACgAABACADAHeDBCBCnBSFJDGGFCBCABDCCDIAHBDAACCDAAGFBADTOIOFOPCAAABjLL7nvLLLLLTDLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLJgCgZPwFR4rbMcmMbDoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGgCjzX2p9KpQ2ZoKDCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGgCh/wB5ixxzgjRTgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABoAiOMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMCoAU88888888888888888888888888888888888888888888888888888888888ooAU88888888888888888888888880888888888888888888888888888888888ooAU8888888888888LpIl4QEy5UUXRZampUh422WksOBo0QYEZ8888888888888ooAU88888888888888888888888888888888888888888888888888888888888ooAU8888888888888888888888888LDEAEEJEI8888888888888888888888888ooAU8888888888888888888888888yfL/xTRKro888888888888888888888888ooAU88888888888888888888888888888888888888888888888888888888888ooAU88888888888G9999fB88888888888888886zzzzzzzzzzzzx88888888888ooAU8888888888818842+p8OGOEMWmxwQkrq88BLUdFiQ/dBBBBA88888888888ooAU88888888888V88Dk4S8888888888888888uPPPNvPPPPPPPN88888888888ooAU88888888888Vrnc9+d8y88888888888888Rwwwwwwwwwwwxz88888888888ooAU88888888888VB8849182pwc88888888888BBwjBBBBBBBBwB88888888888ooAU88888888888VOGOe+B8888888888888888119z77MMMMMMMc88888888888ooAU88888888888V++yywB8888888888888888LDwQwQ8888888888888888888ooAU88888888888888408008408880404444w00w0880wCBDZ88888888888888ooAU88888888888888CiwygNQycBggtgRcAS1shCowsEkSBih88888888888888ooAU88888888888888888888889xxxxxxxxxxxxx98888888888888888888888ooAU8888888888888888888888pDBBBBDBDDBBBDV8888888888888888888888ooAU8888888888888888888888pBAAAUKjJpAAABV8888888888888888888888ooAU8888888888888888888888fBBBBBBBBBBBBBu8888888888888888888888ooAU88888888888888888888888888888888888888888888888888888888888ooAU88888888888888888888888888888888888888888888888888888888888ooAU88888888888888888888888888888888888888888888888888888888888ooAU88888888888888888888888888888888888888888888888888888888888ooAU88888888888888888888888888888888888888888888888888888888888ooAU88888888888888888888888888888888888888888888888888888888888ooAU88888888888888888888888888888888888888888888888888888888888ooAU88888888888888888888888888888888888888888888888888888888888ooAU88888888888888888888888888888888888888888888888888888888888soAU8888888888888888888888888884xxxxxxx088888888888888888888888ooAUMEU8M888oLW8Q44wwUU0oQ8w4wUKDwLXTj+388888888888888888888888ooAUi/fcx888obBgswIIAUE04I0gw8UC9dKie0f7DLLKO9qBLAHH9DjFG0HIPDGooAU5RdxQ8888xMMMMMMMc88888888cXBBBBRBcqBDAPXc5wDDTC98PD4ctXQz1ooAU4WJ47jsGPK0888888888888888888888888888888888888888888Ko9XmkooAUeMsd99t9d98888888888888888888888888888888888888888888888888soA88888888888888888888888888888888888888888888888888888888888888A//xAAsEQACAQMCBAUFAAMAAAAAAAAAAREhMWEQQSBAUFEwcZGx4WCBocHwcJDR/9oACAEDAQE/EPoBtJSxjeB3N4FW2qqJyk+5HVpBKnOqpbghdeVNwbgSNSZDIQmNIEdI4ZHS/gqviunFRZRvohonb7kAyMY5jaCwUvGfppMa0NCCJICRE8E6UY63J0kngnhnSdZJ8FpO+k3O4oQuIjjA9r3fEtQzKMtIlMFowUlKkymUymUyifRNlOZZlMplMplMplMplMplMplMplMplMplMplMplMplMplMplMplMplMplMplMplMplMplMplMplHkN8Jp6bPqd1uI+w9hXea/YklOyQhBKlfUUjJWkfkRKRR3G/yfoRF8xlDyf3cSlBVj9lVJIcXnt/V6ihNJbuvuhoFI74KgWPyJioUhAnqigcC2EQ1gckEpmRXJGzUdRRAKVD7j7hUix+CyFaRJUIcsiQqXqQzkrp9hm0vqaeynXAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA5lK/4PTgVhRQVtFrUZTgd6G5WNN+DcVq6Iii1Z2+rEycYH3CpA1Fytikn3LWS5UpT1du26xLkTpzNvkkTlQVwt+xRomNGkn/UG6rdihE0EMN6COK/U+/gxMxMxMxMxMWqw+RSIIIIIIIIIIIII5v2ntrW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) 

Финальным шагом этой операции будет редирект на адрес, указанный в первом пункте в параметре redirect\_url. Одним из параметров запроса при редиректе будет: 

| **Параметры запроса ** |  |
| - | - |
| code  | Одноразовый код для получения маркера доступа к API  |

2. При обработке редиректа со стороны сервера нужно сделать запрос, по которому, имея полученный при редиректе в качестве параметра код, можно получить маркер доступа к API. 

**HTTP-запрос: **

HTTP-Method: POST 

| **Адрес запроса (URI) ** |
| - |
| https://\<server\>.taxcom.ru/core/connect/token  |
| **Параметры запроса**  |
| grant\_type  | Тип подтверждения прав, указывается значение “authorization\_code”  |
| code  | Код, полученный от сервера на предыдущем шаге  |
| redirect\_uri  | Адрес, на который было совершено перенаправление после авторизации, должен совпадать с путем из пункта 1.  |
| **Заголовок запроса ** |
| Authorization:clientId:Secret  | clientId = Публичный идентификатор внешнего приложения, полученный при регистрации  secret – закрытый ключ приложения, полученный при регистрации  Строка clientId:Secret конвертируется в Base64  |
| **Ответ ** |
| \{"access\_token":"9eca5bce0a2a21aaff4b09901b92333a","expires\_in":3600000,"token\_type":"Bearer"\}  |

Маркер, полученный в поле access\_token, в дальнейшем используется в качестве маркера временного доступа при работе с API. Время жизни маркера можно оговаривать при регистрации, а также его можно продлять с помощью специального метода продления времени жизни маркера доступа. 

   3.2 Личные кабинеты 

Метод предназначен для получения списка 	личных кабинетов, к которым имеет доступ авторизованный пользователь API. 

Метод синхронный. 

**HTTP-запрос: **HTTP-Method: GET 

| **Адрес запроса (URI) ** |
| - |
| https://\<server\>.taxcom.ru/API/v2/AccountList  |
| **Заголовок запроса ** |
| Session-Token  | Маркер временного доступа  |

**HTTP-ответ: **

JSON 	ответ 	со 	списком 	личных 	кабинетов. 	Формат 	ответа 	описывается 	схемой «AccountList\_Response.jsonscheme» (Приложение №2). 

**Данные в ответе: **

| **Поле ** | **Тип ** |
| - | - |
| Дата формирования ответа  | datetime  |
| Всего записей  | integer  |
| Номер договора текущего ЛК  | string  |
| Номер договора  | string  |
| Наименование организации  | string  |
| ИНН  | string  |
| КПП  | string  |
| Права администратора  | bit  |
| Доступ к разделу Управление  | bit  |
| Доступ к разделу Мониторинг  | bit  |
| Доступ к разделу Аналитика  | bit  |
| Доступ к разделу Отчеты  | bit  |
| Право просмотра фискальных документов  | bit  |

   3.3 Подразделения 

       3.3.1 Список подразделений ЛК 

Метод предназначен для получения списка подразделений. 

Метод синхронный. 

**HTTP-запрос: **HTTP-Method: GET 

| **Адрес запроса (URI) ** |
| - |
| https://\<server\>.taxcom.ru/API/v2/DepartmentList  |
| **Параметры запроса ** |
| np  | Фильтр по признаку наличия проблемы:  - OK – Нет проблем  - Warning – Предупреждение  - Problem – Есть проблема *Необязательный параметр * |
| pn  | Номер страницы результатов  *Необязательный параметр (если не передан, то возвращается первая страница результатов) * |
| ps  | Кол-во результатов на странице (1-100)  *Необязательный параметр (если не передан, то возвращается 100 записей) * |
| **Заголовок запроса ** |
| Session-Token  | Маркер временного доступа  |

**HTTP-ответ: **

JSON 	ответ 	со 	списком 	подразделений. 	Формат 	ответа 	описывается 	схемой «DepartmentList\_Response.jsonscheme» (Приложение №3). 

**Данные в ответе: **

| **Поле ** | **Тип ** |
| - | - |
| Дата формирования ответа  | datetime  |
| Всего записей  | integer  |
| Записей с учетом фильтра  | integer  |
| Записей в ответе  | integer  |
| ИД подразделения  | string  |
| Название подразделения  | string  |
| Код подразделения  | string  |
| ИД родительского подразделения  | string  |
| Название родительского подразделения  | string  |
| Код родительского подразделения  | string  |
| Признак наличия проблемы  | enum:  - OK – Нет проблем  - Warning – Предупреждение  - Problem – Есть проблема  |

       3.3.2 Сводные данные по подразделению 

Метод предназначен для получения детальной информации по подразделению. 

Метод синхронный. Если подразделение не найдено, метод возвращает код ошибки 3104: «Подразделение не найдено». 

**HTTP-запрос: **HTTP-Method: GET 

| **Адрес запроса (URI) ** |
| - |
| https://\<server\>.taxcom.ru/API/v2/DepartmentInfo  |
| **Параметры запроса ** |
| id  | ИД подразделения  |
| **Заголовок запроса ** |
| Session-Token  | Маркер временного доступа  |

**HTTP-ответ: **

JSON ответ с детальной информацией по торговой точке. Формат ответа описывается схемой «DepartmentInfo\_Response.jsonscheme» (Приложение №3). 

**Данные в ответе: **

| **Поле ** | **Тип ** |
| - | - |
| Дата формирования ответа  | datetime  |
| ИД подразделения  | string  |
| Название подразделения  | string  |
| Код подразделения  | string  |
| ИД родительского подразделения  | string  |
| Название родительского подразделения  | string  |
| Код родительского подразделения  | string  |
| Кол-во торговых точек в подразделении и его дочерних подразделениях  | integer  |
| Кол-во ККТ в подразделении и его дочерних подразделениях  | integer  |
| Кол-во ККТ с проблемой (состояние ККТ)  | integer  |
| Кол-во ККТ с предупреждением (состояние ККТ)  | integer  |
| Кол-во ККТ с проблемой (последний документ)  | integer  |
| Кол-во 	ККТ 	с 	предупреждением 	(последний документ)  | integer  |
| Кол-во ККТ с проблемой (состояние ФН)  | integer  |
| Кол-во ККТ с предупреждением (состояние ФН)  | integer  |
| Кол-во открытых смен  | integer  |
| Кол-во закрытых смен  | integer  |

  3.4 Торговые точки 

      3.4.1 Список торговых точек 

Метод предназначен для получения списка торговых точек, которые входят в подразделение и его дочерние подразделения. Метод может использоваться для получения всех торговых точек. 

Метод синхронный. Если подразделение не найдено, метод возвращает код ошибки 3104: «Подразделение не найдено». 

**HTTP-запрос: **HTTP-Method: GET 

| **Адрес запроса (URI) ** |
| - |
| https://\<server\>.taxcom.ru/API/v2/OutletList  |
| **Параметры запроса ** |
| id  | ИД подразделения  *Необязательный 	параметр 	(не 	передается, получить список всех торговых точек) * | *если 	требуется * |
| np  | Фильтр по признаку наличия проблемы:  - OK – Нет проблем  - Warning – Предупреждение  - Problem – Есть проблема *Необязательный параметр*  |  |
| pn  | Номер страницы результатов  *Необязательный параметр (если не передан, то возвращается первая страница результатов) * |  |
| ps  | Кол-во результатов на странице (1-100)  *Необязательный параметр (если не передан, то возвращается 100 записей) * |  |
| **Заголовок запроса ** |  |
| Session-Token  | Маркер временного доступа  |  |

**HTTP-ответ: **

JSON 	ответ 	со 	списком 	торговых 	точек. 	Формат 	ответа 	описывается 	схемой «OutletList\_Response.jsonscheme» (Приложение №4). 

**Данные в ответе: **

| **Поле ** | **Тип ** |
| - | - |
| Дата формирования ответа  | datetime  |
| Всего записей  | integer  |
| Записей с учетом фильтра  | integer  |
| Записей в ответе  | integer  |
| ИД подразделения  | string  |
| Название подразделения  | string  |
| Код подразделения  | string  |
| ИД торговой точки  | string  |
| Название торговой точки  | string  |
| Код торговой точки  | string  |
| Адрес торговой точки  | string  |
| Признак наличия проблемы  | enum:  - OK – Нет проблем  - Warning – Предупреждение  - Problem – Есть проблема  |

      3.4.2 Сводные данные по торговой точке 

Метод предназначен для получения детальной информации по торговой точке. 

Метод синхронный. Если торговая точка не найдена, метод возвращает код ошибки 3102: «Торговая точка не найдена». 

**HTTP-запрос: **HTTP-Method: GET 

| **Адрес запроса (URI) ** |
| - |
| https://\<server\>.taxcom.ru/API/v2/OutletInfo  |
| **Параметры запроса ** |
| id  | ИД торговой точки  |
| **Заголовок запроса ** |
| Session-Token  | Маркер временного доступа  |

**HTTP-ответ: **

JSON ответ с детальной информацией по торговой точке. Формат ответа описывается схемой «OutletInfo\_Response.jsonscheme» (Приложение №4). 

**Данные в ответе: **

| **Поле ** | **Тип ** |
| - | - |
| Дата формирования ответа  | datetime  |
| ИД торговой точки  | string  |
| Название торговой точки  | string  |
| Код торговой точки  | string  |
| Адрес торговой точки  | string  |
| ИД подразделения  | string  |
| Название подразделения  | string  |
| Код подразделения  | string  |
| ФИО контактного лица  | string  |
| Телефон контактного лица  | string  |
| Электронная почта контактного лица  | string  |
| Кол-во ККТ  | integer  |
| Кол-во ККТ с проблемой (состояние ККТ)  | integer  |
| Кол-во ККТ с предупреждением (состояние ККТ)  | integer  |
| Кол-во ККТ с проблемой (последний документ)  | integer  |
| Кол-во 	ККТ 	с 	предупреждением 	(последний документ)  | integer  |
| Кол-во ККТ с проблемой (состояние ФН)  | integer  |
| Кол-во ККТ с предупреждением (состояние ФН)  | integer  |
| Кол-во открытых смен  | integer  |
| Кол-во закрытых смен  | integer  |

  3.5 ККТ 

      3.5.1 Список ККТ по торговой точке 

Метод предназначен для получения списка ККТ, которые относятся к определенной торговой точке. 

Метод синхронный. Если торговая точка не найдена, метод возвращает код ошибки 3102: «Торговая точка не найдена». 

**HTTP-запрос: **HTTP-Method: GET 

| **Адрес запроса (URI) ** |
| - |
| https://\<server\>.taxcom.ru/API/v2/KKTList  |
| **Параметры запроса ** |
| id  | ИД торговой точки  |
| np  | Фильтр по признаку наличия проблемы:  - OK – Нет проблем  - Warning – Предупреждение  - Problem – Есть проблема *Необязательный параметр*  |
| pn  | Номер страницы результатов  *Необязательный параметр (если не передан, то возвращается первая страница результатов) * |
| ps  | Кол-во результатов на странице (1-100)  *Необязательный параметр (если не передан, то возвращается 100 записей) * |
| **Заголовок запроса ** |
| Session-Token  | Маркер временного доступа  |

**HTTP-ответ: **

JSON ответ со списком ККТ. Формат ответа описывается схемой «KKTList\_Response.jsonscheme» (Приложение №5). 

**Данные в ответе: **

| **Поле ** | **Тип ** |
| - | - |
| Дата формирования ответа  | datetime  |
| Всего записей  | integer  |
| Записей с учетом фильтра  | integer  |
| Записей в ответе  | integer  |
| ИД торговой точки  | string  |
| Название торговой точки  | string  |
| Код торговой точки  | string  |
| Адрес торговой точки  | string  |
| Название  | string  |
| Регистрационный номер ККТ  | string  |
| Заводской номер ККТ  | string  |
| Номер ФН  | string  |
| **Поле ** | **Тип ** |
| Состояние ККТ  | enum:  - Active – Подключена  - Expires – Заканчивается оплата  - Expired – Не оплачена  - Inactive – Отключена пользователем  - Activation – Подключение  - Deactivation – Отключение  - FNChange – Замена ФН  - FNSRegistration – Регистрация в ФНС  - FNSRegistrationError – Ошибка регистрации в ФНС  |
| Признак наличия проблемы  | enum:  - OK – Нет проблем  - Warning – Предупреждение  - Problem – Есть проблема  |

      3.5.2 Список фискальных накопителей по ККТ 

Метод 	предназначен 	для 	получения 	списка 	номеров 	фискальных 	накопителей, 	которые использовались (используются) в конкретной ККТ. 

Метод синхронный. Если рег. номер ККТ не найден, метод возвращает код ошибки 3103: «ККТ не найдена». 

**HTTP-запрос: **

HTTP-Method: GET 

| **Адрес запроса (URI)**  |
| - |
| https://\<server\>.taxcom.ru/API/v2/FnHistory  |
| **Параметры запроса**  |
| kktRegNumber  | Регистрационный номер ККТ  |
| np  | Фильтр по статусу ФН:  - active– активен (используется)  - deactivated – отключен  *Необязательный параметр*  |
| **Заголовок запроса**  |
| Session-Token  | Маркер временного доступа  |

** **

**HTTP-ответ: **

JSON ответ со списком ФН. Формат ответа описывается схемой «FnHistory\_Response.jsonscheme» (Приложение №5) . 

**Данные в ответе: **

| **Поле ** |  | **Тип ** |
| :-: | - | - |
| Дата формирования ответа  | datetime  |  |
| Всего записей  | integer  |  |
| **Поле ** | **Тип ** |
| Записей с учетом фильтра  | integer  |
| Записей в ответе  | integer  |
| Номер ФН  | string  |
| Статус ФН  | enum:  - Active– активный (используется)  - Notactive – отключен  |

  

 

      3.5.3 Сводные данные по ККТ 

Метод предназначен для получения детальной информации по ККТ. 

Метод синхронный. Если фискальный накопитель не найден, метод возвращает код ошибки 3103: «ККТ не найдена». 

**HTTP-запрос: **HTTP-Method: GET 

| **Адрес запроса (URI) ** |
| - |
| https://\<server\>.taxcom.ru/API/v2/KKTInfo  |
| **Параметры запроса ** |
| fn  | Номер фискального накопителя  |
| **Заголовок запроса ** |
| Session-Token  | Маркер временного доступа  |

**HTTP-ответ: **

JSON 	ответ 	с 	детальной 	информации 	по 	ККТ. 	Формат 	ответа 	описывается 	схемой «KKTInfo\_Response.jsonscheme» (Приложение №5). 

**Данные в ответе: **

| **Поле ** | **Тип ** |
| - | - |
| Дата формирования ответа  | datetime  |
| Название  | string  |
| Регистрационный номер ККТ  | string  |
| Заводской номер ККТ  | string  |
| Модель ККТ  | string  |
| Номер ФН  | string  |
| Дата регистрации ФН  | datetime  |
| Срок действия ФН  | string  |
| Статус смены  | enum:  - Open – Смена открыта  - Close – Смена закрыта  - NoData – Нет данных  |
| **Поле ** | **Тип ** |
| Состояние ККТ  | enum:  - Active – Подключена  - Expires – Заканчивается оплата  - Expired – Не оплачена  - Inactive – Отключена пользователем  - Activation – Подключение  - Deactivation – Отключение  - FNChange – Замена ФН  - FNSRegistration – Регистрация в ФНС  - FNSRegistrationError – Ошибка регистрации в ФНС  |
| Оплачена по  | datetime  |
| Состояние ФН  | enum:  - Active – Активен  - Expires – Срок истекает  - Expired – Срок истек  |
| Дата окончания действия ФН  | datetime  |
| Последний документ  | enum:  - OK – Нет проблем  - Warning – Предупреждение  - Problem – Есть проблема  |
| Дата последнего документа  | datetime  |
| ИД торговой точки  | string  |
| Торговая точка  | string  |
| Код торговой точки  | string  |
| Адрес торговой точки  | string  |
| Наименование партнера  | string  |
| ИНН партнера  | string  |
| ФИО контактного лица партнера  | string  |
| Телефон контактного лица  | string  |
| Адрес эл. почты контактного лица  | string  |

  3.6 Смены 

      3.6.1 Список смен за период по ККТ 

Метод предназначен для получения списка смен с датами их открытия и закрытия по номеру фискального накопителя и за период. В ответе возвращаются все смены, которые частично или полностью попадают в указанный период. 

Метод синхронный. Если фискальный накопитель не найден, метод возвращает код ошибки 3103: «ККТ не найдена». 

**HTTP-запрос: **

HTTP-Method: GET 

| **Адрес запроса (URI) ** |
| - |
| https://\<server\>.taxcom.ru/API/v2/ShiftList  |
| **Параметры запроса ** |  |
| fn  | Номер фискального накопителя  |
| begin  | Начало периода в формате: 2017-03-20T10:47:00  |
| end  | Окончание периода в формате: 2017-03-20T10:47:00  |
| pn  | Номер страницы результатов  *Необязательный параметр (если не передан, то возвращается первая страница результатов) * |
| ps  | Кол-во результатов на странице (1-100)  *Необязательный параметр (если не передан, то возвращается 100 записей) * |
| **Заголовок запроса ** |  |
| Session-Token  | Маркер временного доступа  |

**HTTP-ответ: **

JSON ответ со списком смен. Формат ответа описывается схемой «ShiftList\_Response.jsonscheme» (Приложение №6). 

**Данные в ответе: **

| **Поле ** | **Тип ** |
| - | - |
| Дата формирования ответа  | datetime  |
| Всего записей  | integer  |
| Записей с учетом фильтров  | integer  |
| Записей в ответе  | integer  |
| Номер ФН  | string  |
| Номер смены  | integer  |
| Дата открытия  | datetime  |
| Дата закрытия  | datetime  |
| Кол-во чеков за смену  | integer  |

      3.6.2 Сводные данные по смене 

Метод позволяет получить информацию об основных параметрах смены ККТ (открытой или закрытой). 

Метод синхронный. Если фискальный накопитель не найден, метод возвращает код ошибки 3103: «ККТ не найдена». Если смена не найдена, метод возвращает код ошибки 3105: «Смена не найдена». 

**HTTP-запрос: **

HTTP-Method: GET 

| **Адрес запроса (URI) ** |
| - |
| https://\<server\>.taxcom.ru/API/v2/ShiftInfo  |
| **Параметры запроса ** |
| fn  | Номер фискального накопителя  |
| shift  | Номер смены  |
| **Заголовок запроса ** |
| Session - Token  | Маркер временного доступа  |

**HTTP-ответ: **

JSON 	ответ 	с 	информацией 	по 	смене. 	Формат 	ответа 	описывается 	схемой «ShiftInfo\_Response.jsonscheme» (Приложение №6). 

**Данные в ответе: **

| **Поле ** | **Тип ** |
| - | - |
| Дата формирования ответа  | datetime  |
| Номер ФН  | string  |
| Номер смены  | integer  |
| Дата открытия  | datetime  |
| Номер ФД отчета об открытии смены  | integer  |
| Дата закрытия  | datetime  |
| Номер ФД отчета о закрытии смены  | integer  |
| Кассир  | string  |
| Статус  | enum:  Open – Открыта  Close – Закрыта  |
| Сумма (приход; копейки)  | integer  |
| Сумма нал (приход; копейки)  | integer  |
| Сумма безнал (приход; копейки)  | integer  |
| Кол-во чеков (приход)  | integer  |
| Общее кол-во позиций в чеках (приход)  | integer  |
| Сумма продаж/возвратов по чеку с НДС по ставке 0% (приход; копейки)  | integer  |
| Сумма расчета по чеку с НДС по ставке 0% (приход; копейки)  | integer  |
| Сумма 	продаж/возвратов 	по 	чеку 	без 	НДС  (приход; копейки)  | integer  |
| Сумма расчета по чеку без НДС (приход; копейки)  | integer  |
| Сумма продаж/возвратов по чеку с НДС по ставке 10% (приход; копейки)  | integer  |
| Сумма НДС чека по ставке 10% (приход; копейки)  | integer  |
| Сумма НДС чека по ставке 18% (приход; копейки)  | integer  |
| Сумма продаж/возвратов по чеку с НДС по ставке 20% (приход; копейки)  | integer  |
| Сумма НДС чека по ставке 20% (приход; копейки)  | integer  |
| Сумма продаж/возвратов по чеку с НДС по расч.  ставке 10/110 (приход; копейки)  | integer  |
| Сумма НДС чека по расч. ставке 10/110 (приход; копейки)  | integer  |
| Сумма НДС чека по расч. ставке 18/118 (приход; копейки)  | integer  |
| Сумма продаж/возвратов по чеку с НДС по расч.  ставке 20/120 (приход; копейки)  | integer  |
| Сумма НДС чека по расч. ставке 20/120 (приход; копейки)  | integer  |
| Сумма (возврат прихода; копейки)  | integer  |
| Сумма нал (возврат прихода; копейки)  | integer  |
| Сумма безнал (возврат прихода; копейки)  | integer  |


| **Поле ** | **Тип ** |
| - | - |
| Кол-во чеков (возврат прихода)  | integer  |
| Общее кол-во позиций в чеках (возврат прихода)  | integer  |
| Сумма продаж/возвратов по чеку с НДС по ставке 0% (возврат прихода; копейки)  | integer  |
| Сумма расчета по чеку с НДС по ставке 0% (возврат прихода; копейки)  | integer  |
| 	Сумма 	продаж/возвратов 	по 	чеку 	без 	НДС  (возврат прихода; копейки)  | integer  |
| Сумма расчета по чеку без НДС (возврат прихода; копейки)  | integer  |
| Сумма продаж/возвратов по чеку с НДС по ставке 10% (возврат прихода; копейки)  | integer  |
| Сумма НДС чека по ставке 10% (возврат прихода; копейки)  | integer  |
| Сумма НДС чека по ставке 18% (возврат прихода; копейки)  | integer  |
| Сумма продаж/возвратов по чеку с НДС по ставке 20% (возврат прихода; копейки)  | integer  |
| Сумма НДС чека по ставке 20% (возврат прихода; копейки)  | integer  |
| Сумма продаж/возвратов по чеку с НДС по расч.  ставке 10/110 (возврат прихода; копейки)  | integer  |
| Сумма НДС чека по расч. ставке 10/110 (возврат прихода; копейки)  | integer  |
| Сумма НДС чека по расч. ставке 18/118 (возврат прихода; копейки)  | integer  |
| Сумма продаж/возвратов по чеку с НДС по расч.  ставке 20/120 (возврат прихода; копейки)  | integer  |
| Сумма НДС чека по расч. ставке 20/120 (возврат прихода; копейки)  | integer  |
| Сумма (коррекция прихода; копейки)  | integer  |
| Сумма нал (коррекция прихода; копейки)  | integer  |
| Сумма безнал (коррекция прихода; копейки)  | integer  |
| Кол-во чеков (коррекция прихода)  | integer  |
| Сумма расчета по чеку с НДС по ставке 0% (коррекция прихода; копейки)  | integer  |
| Сумма расчета по чеку без НДС (коррекция прихода; копейки)  | integer  |
| Сумма НДС чека по ставке 10% (коррекция прихода; копейки)  | integer  |
| Сумма НДС чека по ставке 18% (коррекция прихода; копейки)  | integer  |
| Сумма НДС чека по ставке 20% (коррекция прихода; копейки)  | integer  |
| 	Сумма 	НДС 	чека 	по 	расч. 	ставке 	10/110  (коррекция прихода; копейки)  | integer  |
| 	Сумма 	НДС 	чека 	по 	расч. 	ставке 	18/118  (коррекция прихода; копейки)  | integer  |
| **Поле ** | **Тип ** |
| Сумма 	НДС 	чека 	по 	расч. 	ставке 	20/120  (коррекция прихода; копейки)  | integer  |
| Сумма (расход; копейки)  | integer  |
| Сумма нал (расход; копейки)  | integer  |
| Сумма безнал (расход; копейки)  | integer  |
| Кол-во чеков (расход)  | integer  |
| Общее кол-во позиций в чеках (расход)  | integer  |
| Сумма продаж/возвратов по чеку с НДС по ставке 0% (расход; копейки)  | integer  |
| Сумма расчета по чеку с НДС по ставке 0% (расход; копейки)  | integer  |
| Сумма 	продаж/возвратов 	по 	чеку 	без 	НДС  (расход; копейки)  | integer  |
| Сумма расчета по чеку без НДС (расход; копейки)  | integer  |
| Сумма продаж/возвратов по чеку с НДС по ставке 10% (расход; копейки)  | integer  |
| Сумма НДС чека по ставке 10% (расход; копейки)  | integer  |
| Сумма НДС чека по ставке 18% (расход; копейки)  | integer  |
| Сумма продаж/возвратов по чеку с НДС по ставке 20% (расход; копейки)  | integer  |
| Сумма НДС чека по ставке 20% (расход; копейки)  | integer  |
| Сумма продаж/возвратов по чеку с НДС по расч.  ставке 10/110 (расход; копейки)  | integer  |
| Сумма НДС чека по расч. ставке 10/110 (расход; копейки)  | integer  |
| Сумма НДС чека по расч. ставке 18/118 (расход; копейки)  | integer  |
| Сумма продаж/возвратов по чеку с НДС по расч.  ставке 20/120 (расход; копейки)  | integer  |
| Сумма НДС чека по расч. ставке 20/120 (расход; копейки)  | integer  |
| Сумма (возврат расхода; копейки)  | integer  |
| Сумма нал (возврат расхода; копейки)  | integer  |
| Сумма безнал (возврат расхода; копейки)  | integer  |
| Кол-во чеков (возврат расхода)  | integer  |
| Общее кол-во позиций в чеках (возврат расхода)  | integer  |
| Сумма продаж/возвратов по чеку с НДС по ставке 0% (возврат расхода; копейки)  | integer  |
| Сумма расчета по чеку с НДС по ставке 0% (возврат расхода; копейки)  | integer  |

  3.7 Документы 

      3.7.1 Список документов по смене 

Метод позволяет получить краткую информацию по чекам за смену и данных о суммах. 

Метод синхронный. Если фискальный накопитель не найден, метод возвращает код ошибки 3103: «ККТ не найдена». Если смена не найдена, метод возвращает код ошибки 3105: «Смена не найдена». 

**HTTP-запрос: **HTTP-Method: GET 

| **Адрес запроса (URI) ** |
| - |
| https://\<server\>.taxcom.ru/API/v2/DocumentList  |
| **Параметры запроса ** |
| fn  | Номер фискального накопителя  |
| shift  | Номер смены  |
| type  | Тип документа:  - 2 – отчет об открытии смены  - 21 – отчет о текущем состоянии расчетов  - 3 – кассовый чек  - 31 – кассовый чек коррекции  - 4 – бланк строгой отчетности  - 41 – бланк строгой отчетности коррекции  - 5 – отчет о закрытии смены  *Необязательный параметр * *Можно передавать несколько значений, например: * …type=2&type=5…  |
| pn  | Номер страницы результатов  *Необязательный параметр (если не передан, то возвращается первая страница результатов) * |
| ps  | Кол-во результатов на странице (1-100)  *Необязательный параметр (если не передан, то возвращается 100 записей) * |
| **Заголовок запроса ** |
| Session-Token  | Маркер временного доступа  |

**HTTP-ответ: **

JSON 	ответ 	со 	списком 	документов. 	Формат 	ответа 	описывается 	схемой «DocumentList\_Response.jsonscheme» (Приложение №7). 

**Данные в ответе: **

| **Поле ** | **Тип ** |
| - | - |
| Дата формирования ответа  | datetime  |
| Всего записей  | integer  |
| Записей с учетом фильтра  | integer  |
| Записей в ответе  | integer  |
| Номер ФН  | string  |
| Номер смены  | integer  |
| Тип документа  | string  |
| Дата и время  | datetime  |
| Номер ФД  | integer  |
| Номер за смену  | integer  |
| ФПД  | string  |
| Кассир  | string  |
| **Поле ** | **Тип ** |  |
| Система налогообложения  | enum:  - OSN – ОСН  - USNIncome – УСН доход  - USNIncomeExpenditure 	– 	УСН расход  - ENVD – ЕНВД  - ESN – ЕСН  - Patent – Патент  | доход- |
| Признак расчета  | enum:  - Income – Приход  - IncomeReturn – Возврат прихода  - Expenditure – Расход  - ExpendituReReturn – Возврат расхода  |  |
| Сумма (копейки)  | integer  |  |
| Сумма нал (копейки)  | integer  |  |
| Сумма безнал (копейки)  | integer  |  |
| Сумма без НДС (копейки)  | integer  |  |
| Сумма с НДС 0% (копейки)  | integer  |  |
| НДС 10% (копейки)  | integer  |  |
| НДС 18% (копейки)  | integer  |  |
| НДС 20% (копейки)  | integer  |  |
| НДС 10/110 (копейки)  | integer  |  |
| НДС 18/118 (копейки)  | integer  |  |
| НДС 20/120 (копейки)  | integer  |  |
| Сумма по чеку (БСО) предоплатой (копейки)  | integer  |  |
| Сумма по чеку (БСО) постоплатой (копейки)  | integer  |  |
| Сумма по чеку (БСО) встречным предоставлением (копейки)  | integer  |  |

      3.7.2 Данные документа 

Метод предназначен для получения содержимого документа. 

Метод синхронный. Если фискальный накопитель не найден, метод возвращает код ошибки 3103: «ККТ не найдена». Если документ не найден, метод возвращает код ошибки 3101 «Документ не найден». 

**HTTP-запрос: **

HTTP-Method: GET 

| **Адрес запроса (URI) ** |
| - |
| https://\<server\>.taxcom.ru/API/v2/DocumentInfo  |
| **Параметры запроса ** |
| fn  | Номер фискального накопителя  |
| fd  | Номер фискального документа  |
| **Заголовок запроса ** |
| Session-Token  | Маркер временного доступа  |

**HTTP-ответ: **

JSON ответ с данными документа. Формат ответа описывается схемой DocumentInfo\_Response (Приложение №7). В теге documentFormatDate указывается дата формата фискального документа (05.05.2016 или 21.03.2017). 

Пример ответа можно посмотреть в файле DocumentInfo\_Respose\_Example (Приложение №7). 

      3.7.3 Ссылка на документ 

Метод предназначен для получения ссылки на документ в сервисе Такском Чек. 

Метод синхронный. Если фискальный накопитель не найден, метод возвращает код ошибки 3103: «ККТ не найдена». Если документ не найден, метод возвращает код ошибки 3101 «Документ не найден». 

**HTTP-запрос: **HTTP-Method: GET 

| **Адрес запроса (URI) ** |
| - |
| https://\<server\>.taxcom.ru/API/v2/DocumentURL  |
| **Параметры запроса ** |
| fn  | Номер фискального накопителя  |
| fd  | Номер фискального документа  |
| **Заголовок запроса ** |
| Session-Token  | Маркер временного доступа  |

**HTTP-ответ: **

JSON ответ со ссылкой на документ. Формат ответа описывается схемой DocumentURL\_Response (Приложение №7). 

      3.7.4 Печать документа 

            3.7.4.1 Печать документа в HTML-формате 

Метод предназначен для печати документа в формате HTML. 

Метод синхронный. Если у пользователя есть права на API, но нет прав на кассу, по которой делается запрос, метод возвращает код ошибки 3106: «Не найдено ни одной ККТ». 

**HTTP-запрос: **

HTTP-Method: GET 

| **Адрес запроса (URI) ** |
| - |
| https://\<server\>.taxcom.ru/API/v2/PrintDocument/html?  |
| **Параметры запроса ** |
| kktId  | Заводской номер ККТ  |
| fp  | Фискальный признак документа  |
| **Заголовок запроса ** |
| Session-Token  | Маркер временного доступа  |

**HTTP-ответ: **

HTML-документ. 

            3.7.4.2 Печать документа в PDF-формате 

Метод предназначен для печати документа в формате PDF. 

Метод синхронный. Если у пользователя есть права на API, но нет прав на кассу, по которой делается запрос, метод возвращает код ошибки 3106: «Не найдено ни одной ККТ». 

**HTTP-запрос: **HTTP-Method: GET 

| **Адрес запроса (URI) ** |
| - |
| https://\<server\>.taxcom.ru/API/v2/PrintDocument/pdf?  |
| **Параметры запроса ** |
| kktId  | Заводской номер ККТ  |
| fp  | Фискальный признак документа  |
| **Заголовок запроса ** |
| Session-Token  | Маркер временного доступа  |

**HTTP-ответ: **

PDF-документ. 

      3.7.5 Получение списка отчетов о регистрации и перерегистрации 

Метод предназначен для получения списка отчетов о регистрации и перерегистрации. 

**HTTP-запрос: **

HTTP-Method: POST 

| **Адрес запроса (URI) ** |
| - |
| https://\<server\>.taxcom.ru/API/v2/GetRegistrationReport  |
| **Заголовок запроса ** |
| Session-Token  | Маркер временного доступа  |
| Content-Type  | application/json  |
| **Тело запроса ** |
| Список фискальных накопителей. Описываются схемой «GetRegistrationReport\_Request.jsonscheme» (Приложение №7).  |

 

**HTTP-ответ: **

JSON ответ с со списком отчетов о регистрации и перерегистрации. Формат ответа описывается схемой «GetRegistrationReport\_Response.jsonscheme» (Приложение №7). 

 

| **Поле ** | **Описание ** | **Тип ** |
| - | - | - |
| verfd   | Тег 1209 номер версии ФФД  | integer  |
| t1190   | Тег 1190 версия ФФД ФН)  | integer  |
| snfn   | Тег 1041 номер ФН  | string  |
| kktno   | Тег 1037 регистрационный номер ККТ  | string  |
| Iur   | Тег 1018 ИНН пользователя  | string  |
| fdno   | Тег 1040 номер ФД  | integer  |
| dt   | Тег 1012 дата, время  | datetime  |
| fpd   | Тег 1077 ФПД  | string  |
| Iofd   | Тег 1017  | string  |
| systax  | Тег 1062 система налогообложения  | integer  |
| aten  | Тег 1056 признак шифрования  | integer  |
| om  | Тег 1002 признак автономного режима  | integer  |
| am  | Тег 	1001 	признак 	автоматического режима  | integer  |
| t1290  | Тег 1290 признак условий применения ККТ  | integer  |
| t1213  | Тег 1213 ресурс ключей ФП  | integer  |
| cshr  | Тег 1021 кассир  | string  |
| ofd  | Тег 1046 наименования ОФД  | string  |
| usr  | Тег 1048 наименование пользователя  | string  |
| adp  | Тег 1009 адрес расчетов  | string  |
| adsnd  | Тег 1117 адрес электронной почты отправителя чека  | string  |
| t1187  | Тег 1187 место расчетов  | string  |
| ults  | Тег 1060 адрес сайта ФНС  | string  |
| snkkt  | Тег 1013 заводской номер ККТ  | integer  |
| t1189  | Тег 1189 версия ФФД ККТ  | string  |
| t1188  | Тег 1188 версия ККТ  | string  |
| t1205  | Тег 	1205 	коды 	причин 	изменения  сведений о ккт  | Integer\[\]  |
| docType  | Тип документа  | integer  |

 

  3.8 Регистрация (перерегистрация) ККТ в ФНС 

      3.8.1 Создание черновика заявления на регистрацию ККТ в ФНС 

Метод предназначен для создания черновика заявления на регистрацию ККТ в ФНС. Метод позволяет использовать маркер интеграции, полученный в сервисе Такском-Касса, при условии, что в запросе передается также ИД интегратора. 

Метод синхронный. 

Если ККТ с указанным номером ФН уже существует в системе, метод возвращает ошибку 3201 «ККТ уже существует». 

**HTTP-запрос: **HTTP-Method: POST 

| **Адрес запроса (URI) ** |
| - |
| https://\<server\>.taxcom.ru/API/v2/fns/CreateKKTRegApp  |
| **Заголовок запроса ** |
| Session-Token  | Маркер временного доступа  |
| Content-Type  | application/json  |
| **Тело запроса ** |
| Данные ККТ и ФН. Описывается схемой «CreateKKTRegApp\_Request.jsonscheme» (Приложение №8).  |

**HTTP-ответ: **

JSON 	ответ 	с 	данными 	созданного 	заявления. 	Формат 	ответа 	описывается 	схемой «CreateKKTRegApp\_Response.jsonscheme» (Приложение №8). 

**Данные в запросе: **

| **Поле ** | **Тип ** |
| - | - |
| Заводской номер ККТ  | string  |
| Модель ККТ  | string  |
| Заводской номер ФН  | string  |
| Модель ФН  | string  |
| Уникальный идентификационный номер по ФИАС  | string  |
| Индекс  |  | string  |
| Код региона  |  | string  |
| Район  |  | string  |
| Город  |  | string  |
| Населенный пункт  |  | string  |
| Улица  |  | string  |
| Дом  |  | string  |
| Корпус  |  | string  |
| Квартира (офис)  |  | string  |
| Наименование места установки ККТ  |  | string  |
| Код налогового органа  |  | string  |
| Признак проведения лотереи  |  | boolean  |
| Признак проведения азартных игр  |  | boolean  |
| Признак 	банковского 	платежного  (субагента)  | агента  | boolean  |
| Признак платежного агента (субагента)  |  | boolean  |
| Признак автоматического режима  |  | boolean  |
| Номер автомата  |  | string  |
| Признак использования в Интернете  |  | boolean  |
| Признак развозной торговли  |  | boolean  |
| Признак АС БСО  |  | boolean  |
| Признак продажи подакцизных товаров  |  | boolean  |
| **Поле ** | **Тип ** |
| Признак использования при выдаче (получении) обменных знаков игорного заведения и выдаче (получении) денежных средств в обмен на предъявленные обменные знаки игорного заведения  | boolean  |
| Признак использования при осуществлении расчетов за маркированные товары  | boolean  |
| Признак установки принтера в автомате  | boolean  |
| Признак шифрования  | boolean  |
| Номер версии формата фискальных документов  | string  |

**Данные в ответе: **

| **Поле ** | **Тип ** |
| - | - |
| Номер заявления  | string  |
| Дата заявления  | datetime  |

      3.8.2 Создание черновика заявления на перерегистрацию ККТ в ФНС 

Метод предназначен для создания черновика заявления на перерегистрацию ККТ в ФНС. Метод позволяет использовать маркер интеграции, полученный в сервисе Такском-Касса, при условии, что в запросе передается также ИД интегратора. 

Метод синхронный. 

**HTTP-запрос: **HTTP-Method: POST 

| **Адрес запроса (URI) ** |
| - |
| https://\<server\>.taxcom.ru/API/v2/fns/CreateKKTRe-RegApp  |
| **Заголовок запроса ** |
| Session-Token  | Маркер временного доступа  |
| Content-Type  | application/json  |
| **Тело запроса ** |
| Данные ККТ и ФН. Описывается схемой «CreateKKTRe-RegApp\_Request.jsonscheme» (Приложение №8).  |

**HTTP-ответ: **

JSON ответ с данными созданного заявления. Формат ответа описывается схемой «CreateKKTReRegApp\_Response.jsonscheme» (Приложение №8). 

**Данные в запросе: **

| **Поле ** | **Тип ** |
| - | - |
| Регистрационный номер ККТ  | string  |
| Заводской номер ККТ  | string  |
| Модель ККТ  | string  |
| Текущий заводской номер ФН  | string  |
| Текущая модель ФН  | string  |
| Уникальный идентификационный номер по ФИАС  | string  |
| Индекс  | string  |


| **Поле ** | **Тип ** |
| - | - |
| Код региона  | string  |
| Район  | string  |
| Город  | string  |
| Населенный пункт  | string  |
| Улица  | string  |
| Дом  | string  |
| Корпус  | string  |
| Квартира (офис)  | string  |
| Наименование места установки ККТ  | string  |
| Код налогового органа  | string  |
| Признак перерегистрации контрольно-кассовой техники в связи с изменением адреса и места установки  | boolean  |
| Признак перерегистрации контрольно-кассовой техники в связи со сменой оператора фискальных данных  | boolean  |
| Признак перерегистрации контрольно-кассовой техники в связи с изменением сведений о применении в составе автоматического устройства  | boolean  |
| Номер автомата  | string  |
| Признак перерегистрации контрольно-кассовой техники в связи с заменой фискального накопителя  | boolean  |
| Заводской номер ФН  | string  |
| Модель ФН  | string  |
| Признак перерегистрации контрольно-кассовой техники в связи с переходом из автономного режима в обычный режим  | boolean  |
| Признак перерегистрации контрольно-кассовой техники в связи с переходом из обычного режима в автономный режим  | boolean  |
| Признак перерегистрации контрольно-кассовой техники в связи с изменением наименования пользователя контрольно-кассовой техники  | boolean  |
| Фамилия пользователя контрольно-кассовой техники  | string  |
| Имя пользователя контрольно-кассовой техники  | string  |
| Отчество пользователя контрольно-кассовой техники  | string  |
| Признак 	перерегистрации 	контрольно-кассовой 	техники 	по 	иным причинам  | boolean  |
| Замена ФН в связи с поломкой  | boolean  |
| Дата и время получения фискального признака документа «Отчет о закрытии фискального накопителя»  | string  |
| Номер 	фискального 	документа 	«Отчет 	о 	закрытии 	фискального накопителя»  | integer  |
| Фискальный 	признак 	документа 	«Отчет 	о 	закрытии 	фискального накопителя»  | string  |
| Дата и время получения фискального признака документа «Отчет о регистрации/об изменении параметров регистрации»  | string  |
| Номер фискального документа «Отчет о регистрации/об изменении параметров регистрации»  | integer  |
| Фискальный признак документа «Отчет о регистрации/об изменении параметров регистрации»  | string  |
| Признак проведения лотереи  | boolean  |
| Признак проведения азартных игр  | boolean  |
| **Поле ** | **Тип ** |
| Признак банковского платежного агента (субагента)  | boolean  |
| Признак платежного агента (субагента)  | boolean  |
| Признак автоматического режима  | boolean  |
| Номер автомата  | string  |
| Признак использования в Интернете  | boolean  |
| Признак развозной торговли  | boolean  |
| Признак АС БСО  | boolean  |
| Признак продажи подакцизных товаров  | boolean  |
| Признак использования при выдаче (получении) обменных знаков игорного заведения и выдаче (получении) денежных средств в обмен на предъявленные обменные знаки игорного заведения  | boolean  |
| Признак использования при осуществлении расчетов за маркированные товары  | boolean  |
| Признак установки принтера в автомате  | boolean  |
| Признак шифрования  | boolean  |
| Номер версии формата фискальных документов  | string  |

**Данные в ответе: **

| **Поле ** | **Тип ** |
| - | - |
| Номер заявления  | string  |
| Дата заявления  | datetime  |

 

      3.8.3 Получение заявления на регистрацию/перерегистрацию ККТ в ФНС 

Метод предназначен для получения xml-документа заявления на регистрацию/перерегистрацию ККТ в ФНС в формате base64. Метод позволяет использовать маркер интеграции, полученный в сервисе Такском-Касса, при условии, что в запросе передается также ИД интегратора. 

Метод синхронный. 

**HTTP-запрос: **HTTP-Method: GET 

| **Адрес запроса (URI) ** |
| - |
| https://\<server\>.taxcom.ru/API/v2/fns/xmlRegistration  |
| **Параметры запроса ** |
| requestNumber  | Номер созданного ранее черновика заявки  |
| certThumbprint  | Отпечаток сертификата, которым планируется подписывать документ при отправке в ФНС  |
| **Заголовок запроса ** |
| Session-Token  | Маркер временного доступа  |

**HTTP-ответ: **

JSON 	ответ 	с 	данными 	созданного 	заявления. 	Формат 	ответа 	описывается 	схемой 

«XmlRegistration\_Response.jsonscheme» (Приложение №8). 

**Данные в ответе: **

| **Поле ** | **Тип ** |
| - | - |
| Заявление на регистрацию/перерегистрацию ККТ в ФНС в формате base64  | string  |

 

      3.8.4 Получение отчета о регистрации ККТ 

Метод предназначен для получения xml-документа отчета о регистрации ККТ в ФНС в формате base64. Метод позволяет использовать маркер интеграции, полученный в сервисе Такском-Касса, при условии, что в запросе передается также ИД интегратора. 

Метод синхронный. 

**HTTP-запрос: **HTTP-Method: GET 

| **Адрес запроса (URI) ** |
| - |
| https://\<server\>.taxcom.ru/API/v2/fns/xmlReport  |
| **Параметры запроса ** |
| requestNumber  | Номер заявки  |
| fiscalMarkerReceiptDate  | Дата и время получения фискального признака  |
| fiscalDocumentNumber  | Номер фискального документа  |
| fiscalMarker  | Фискальный признак  |
| certThumbprint  | Отпечаток сертификата, которым планируется подписывать документ при отправке в ФНС  |
| **Заголовок запроса ** |
| Session-Token  | Маркер временного доступа  |

**HTTP-ответ: **

JSON 	ответ 	с 	данными 	созданного 	заявления. 	Формат 	ответа 	описывается 	схемой «XmlReport\_Response.jsonscheme» (Приложение №8). 

**Данные в ответе: **

| **Поле ** | **Тип ** |
| - | - |
| Отчет о регистрации ККТ в формате base64  | string  |

      3.8.5 Отправка заявления о регистрации/перерегистрации ККТ в ФНС  

Метод предназначен для отправки заявления о регистрации/перерегистрации ККТ в ФНС. Для отправки заявления в ФНС нужно предварительно подписать заявление в формате base64 открепленной подписью соответствующего сертификата. Метод позволяет использовать маркер интеграции, полученный в сервисе Такском-Касса, при условии, что в запросе передается также ИД интегратора. 

Метод синхронный. 

**HTTP-запрос: **HTTP-Method: POST 

| **Адрес запроса (URI) ** |  |
| - | - |
| https://\<server\>.taxcom.ru/API/v2/fns/sendRegistration  |  |
| **Заголовок запроса ** |  |
| Session-Token  | Маркер временного доступа  |  |
| Content-Type  | application/json  |  |
| **Тело запроса ** |  |
| Данные 	заявления 	и 	подписи. 	Описывается 	схемой (Приложение №8).  | «SendRegistration\_Request.jsonscheme»  |

**HTTP-ответ: **

JSON 	ответ 	с 	данными 	созданного 	заявления. 	Формат 	ответа 	описывается 	схемой 

«SendRegistration\_Response.jsonscheme» (Приложение №8). 

**Данные в ответе: **

| **Поле ** | **Тип ** |
| - | - |
| Наименование типа заявления (Регистрация ККТ, Перерегистрация ККТ)  | string  |
| Номер 	статуса 	заявления 	после 	отправки документа  | integer  |
| Наименование статуса заявления после отправки документа  | string  |

 

      3.8.6 Отправка отчета о регистрации ККТ в ФНС  

Метод предназначен для отправки заявления о регистрации/перерегистрации ККТ в ФНС. Для отправки отчета в ФНС нужно предварительно подписать заявление в формате base64 открепленной подписью соответствующего сертификата. Метод позволяет использовать маркер интеграции, полученный в сервисе Такском-Касса, при условии, что в запросе передается также ИД интегратора. 

Метод синхронный. 

**HTTP-запрос: **

HTTP-Method: POST 

| **Адрес запроса (URI) ** |
| - |
| https://\<server\>.taxcom.ru/API/v2/fns/sendReport  |
| **Заголовок запроса ** |
| Session-Token  | Маркер временного доступа  |
| Content-Type  | application/json  |
| **Тело запроса ** |
| Данные отчета и подписи. Описывается схемой «SendReport\_Request.jsonscheme» (Приложение №8).  |

**HTTP-ответ: **

JSON 	ответ 	с 	данными 	созданного 	заявления. 	Формат 	ответа 	описывается 	схемой «SendReport\_Response.jsonscheme» (Приложение №8). 

**Данные в ответе: **

| **Поле ** | **Тип ** |
| - | - |
| Наименование типа заявления (Регистрация ККТ, Перерегистрация ККТ)  | string  |
| Номер 	статуса 	заявления 	после 	отправки документа  | integer  |
| Наименование статуса заявления после отправки документа  | string  |

 

      3.8.7 Получение статуса заявки 

Метод предназначен для получения статуса заявки регистрации ККТ в ФНС. Метод помогает определить на каком этапе находится заявка и возникшие проблемы при обработке заявлений и отчетов на стороне ФНС. Метод позволяет использовать маркер интеграции, полученный в сервисе Такском-Касса, при условии, что в запросе передается также ИД интегратора. 

Метод синхронный. 

**HTTP-запрос: **HTTP-Method: GET 

| **Адрес запроса (URI) ** |
| - |
| https://\<server\>.taxcom.ru/API/v2/fns/request/status  |
| **Параметры запроса ** |
| requestNumber  | Номер заявки  |
| **Заголовок запроса ** |
| Session-Token  | Маркер временного доступа  |

**HTTP-ответ: **

JSON 	ответ 	с 	данными 	созданного 	заявления. 	Формат 	ответа 	описывается 	схемой 

«Status\_Response.jsonscheme» (Приложение №8). 

**Данные в ответе: **

| **Поле ** | **Тип ** |
| - | - |
| Наименование типа заявления (Регистрация ККТ, Перерегистрация ККТ)  | string  |
| Номер статуса заявления  | integer  |
| Наименование статуса заявления  | string  |
| Причина отказа в случае перехода заявки в ошибочный статус  | string  |

 

      3.8.8 Получение присвоенного номера РНМ 

Метод предназначен для получения присвоенного номера РНМ. Метод работает в двух режимах: получение РНМ в виде 16-значного числа или в виде pdf-документа о присвоении РНМ. Метод позволяет использовать маркер интеграции, полученный в сервисе Такском-Касса, при условии, что в запросе передается также ИД интегратора. 

Метод синхронный. 

**HTTP-запрос: **HTTP-Method: GET 

| **Адрес запроса (URI) ** |
| - |
| https://\<server\>.taxcom.ru/API/v2/fns/rnmCard  |
| **Параметры запроса ** |
| requestNumber  | Номер заявки  |
| pdf  | Признак получения результата в виде уведомления о присвоения РНМ в формате PDF или в виде номера РНМ  |
| **Заголовок запроса ** |
| Session-Token  | Маркер временного доступа  |

**HTTP-ответ: **

В случае передачи параметра pdf = true, ответом является pdf-документ (application/pdf). 

В противном случае ответом является JSON ответ с данными созданного заявления. Формат ответа описывается схемой «RnmCard\_Response.jsonscheme» (Приложение №8). 

**Данные в ответе: **

| **Поле ** | **Тип ** |
| - | - |
| Присвоенный РНМ  | string  |

 

      3.8.9 Получение карточки регистрации ККТ 

Метод предназначен для получения карточки регистрации ККТ в формате pdf-документа. Метод позволяет использовать маркер интеграции, полученный в сервисе Такском-Касса, при условии, что в запросе передается также ИД интегратора. 

Метод синхронный. 

**HTTP-запрос: **

HTTP-Method: GET 

| **Адрес запроса (URI) ** |
| - |
| https://\<server\>.taxcom.ru/API/v2/fns/kktRegCard  |
| **Параметры запроса ** |
| requestNumber  | Номер заявки  |
| **Заголовок запроса ** |
| Session-Token  | Маркер временного доступа  |

**HTTP-ответ: **

Pdf-документ карточки регистрации ККТ (application/pdf). 

      3.8.10 Получение списка моделей ККТ 

Метод предназначен для получения списка моделей ККТ и их дальнейшего указания при создании черновика на регистрацию и перерегистрацию ККТ. Метод работает в двух режимах: выгрузка всех моделей ККТ и выгрузка актуальных моделей ККТ. 

Метод синхронный. 

**HTTP-запрос: **HTTP-Method: GET 

| **Адрес запроса (URI) ** |
| - |
| https://\<server\>.taxcom.ru/API/v2/fns/kktModels  |
| **Параметры запроса ** |
| type  | Тип выгружаемых моделей ККТ: 0 — все модели ККТ, 1 — только актуальные модели ККТ  |

**HTTP-ответ: **

JSON 	ответ 	с 	данными 	о 	моделях 	ККТ. 	Формат 	ответа 	описывается 	схемой «KktModels\_Response.jsonscheme» (Приложение №8). 

 

      3.8.11 Получение списка моделей ФН 

Метод предназначен для получения списка моделей ФН и их дальнейшего указания при создании черновика на регистрацию и перерегистрацию ККТ. Метод работает в двух режимах: выгрузка всех моделей ФН и выгрузка актуальных моделей ФН. 

Метод синхронный. 

**HTTP-запрос: **HTTP-Method: GET 

| **Адрес запроса (URI) ** |
| - |
| https://\<server\>.taxcom.ru/API/v2/fns/fnModels  |
| **Параметры запроса ** |
| type  | Тип выгружаемых моделей ФН: 0 — все модели ФН, 1 — только актуальные модели ФН  |

**HTTP-ответ: **

JSON 	ответ 	с 	данными 	о 	моделях 	ФН. 	Формат 	ответа 	описывается 	схемой 

«FnModels\_Response.jsonscheme» (Приложение №8). 

      3.8.12 Получение информации о ФН из реестра ФНС 

Метод предназначен для проверки заводского номера фискального накопителя данных по реестру ФНС и, в частности, для получения модели фискального накопителя и его статуса регистрации в ФНС. 

Метод синхронный. Авторизация по маркеру не нужна. 

**HTTP-запрос: **HTTP-Method: GET 

| **Адрес запроса (URI) ** |
| - |
| https://\<server\>.taxcom.ru/API/v2/fns/fnInfo  |
| **Параметры запроса ** |
| fn  | Заводской номер ФН  |

**HTTP-ответ: **

JSON ответ с данными об экземпляре фискального накопителя. Формат ответа описывается схемой «fnInfo\_Response.jsonscheme» (Приложение №8). 

      3.8.13 Получение информации о ККТ из реестра ФНС по заводскому номеру 

Метод предназначен для проверки пары заводской номер + модель ККТ по реестру ФНС и, в частности, для получения статуса регистрации ККТ в ФНС.  

Метод синхронный. Авторизация по маркеру не нужна. 

**HTTP-запрос: **HTTP-Method: GET 

| **Адрес запроса (URI) ** |
| - |
| https://\<server\>.taxcom.ru/API/v2/fns/kktInfoFactory  |
| **Параметры запроса ** |
| kktId  | Заводской номер ККТ  |
| modelCode  | Код модели ККТ  |

**HTTP-ответ: **

JSON 	ответ 	с 	данными 	об 	экземпляре 	ККТ. 	Формат 	ответа 	описывается 	схемой «kktInfoFactory\_Response.jsonscheme» (Приложение №8). 

      3.8.14 Получение информации о ККТ из реестра ФНС по регистрационному номеру 

Метод предназначен для проверки пары регистрационный номер ККТ + ИНН пользователя ККТ по реестру ФНС и, в частности, для получения статуса регистрации ККТ в ФНС. 

Метод синхронный. Авторизация по маркеру не нужна. 

**HTTP-запрос: **

HTTP-Method: GET 

| **Адрес запроса (URI) ** |
| - |
| https://\<server\>.taxcom.ru/API/v2/fns/kktInfoReg  |
| **Параметры запроса ** |
| kktRegNumber  | Регистрационный номер ККТ  |
| inn  | ИНН пользователя ККТ  |

**HTTP-ответ: **

JSON ответ с данными об экземпляре ККТ. Формат ответа описывается схемой «kktInfoReg\_Response.jsonscheme» (Приложение №8). 

 

 

 

 

 

 

 

 	 

  3.9 Снятие с учета ККТ в ФНС 

      3.9.1 Создание черновика заявления на снятие ККТ с учета в ФНС 

Метод предназначен для создания черновика заявления на снятие ККТ с учета в ФНС. Метод позволяет использовать маркер интеграции, полученный в сервисе Такском-Касса, при условии, что в запросе передается также ИД интегратора. 

Метод синхронный. Существует два варианта вызова метода: 

- в заголовке запроса использовать маркер временного доступа (Session-Token), полученный при помощи одного из методов аутентификации; 

- в заголовке запроса использовать маркер интеграции (Integration-Token), полученный в сервисе Такском-Касса, и также ИД интегратора (Integrator-ID), предоставленный Такском. 

Если ККТ не найдена, метод возвращает ошибку 3103 «ККТ не найдена». 

**HTTP-запрос: **HTTP-Method: POST 

| **Адрес запроса (URI) ** |
| - |
| https://\<server\>.taxcom.ru/API/v2/CreateKKTRemovalApp  |
| **Заголовок запроса ** |
| Session-Token  | Маркер временного доступа  *Необязательный параметр (не передается, если используется пара Integration-Token/Integrator-ID) * |
| Integration-Token  | Маркер интеграции  *Необязательный параметр (не передается, если используется * *Session-Token)*  |
| Integrator-ID  | ИД интегратора  *Необязательный параметр (не передается, если используется * *Session-Token)*  |
| Content-Type  | application/json  |
| **Тело запроса ** |
| Данные 	ККТ 	и 	ФН. 	Описывается 	схемой 	«CreateKKTRemovalApp\_Request.jsonscheme» (Приложение №9).  |

**HTTP-ответ: **

JSON 	ответ 	с 	данными 	созданного 	заявления. 	Формат 	ответа 	описывается 	схемой «CreateKKTRemovalApp\_Response.jsonscheme» (Приложение №9). 

**Данные в запросе: **

| **Поле ** | **Тип ** |
| - | - |
| Регистрационный номер ККТ  | string  |
| Заводской номер ККТ  | string  |
| Модель ККТ  | string  |
| Признак хищения ККТ  | boolean  |
| Признак потери ККТ  | boolean  |
| Дата и время получения фискального признака  | datetime  |
| **Поле ** | **Тип ** |
| Номер ФД  | integer  |
| Фискальный признак документа  | string  |

**Данные в ответе: **

| **Поле ** | **Тип ** |
| - | - |
| Номер заявления  | string  |
| Дата заявления  | datetime  |

  3.10 Подключение ККТ через подтверждение полученных «Отчетов о 

  3.11 регистрации/перерегистрации» 

       3.11.1 Список доступных «Отчетов о регистрации/перерегистрации» 

Метод предназначен для получения списка Отчетов о регистрации/перерегистрации по всему кабинету. 

Метод синхронный.  

**HTTP-запрос: **

HTTP-Method: GET 

| **Адрес запроса (URI) ** |
| - |
| https://\<server\>.taxcom.ru/API/v2/DraftList  |
| **Заголовок запроса ** |
| Session-Token  | Маркер временного доступа  |
| Content-Type  | Application-json  |

**HTTP-ответ: **

JSON ответ со списком Отчетов о регистрации/перерегистрации. Формат ответа описывается схемой «DraftList\_Response.jsonscheme» (Приложение №10). 

**Данные в ответе: **

| **Поле ** | **Тип ** |
| - | - |
| Дата формирования ответа  | datetime  |
| Всего записей  | integer  |
| Кол-во записей после применения фильтров  | integer  |
| Кол-во записей попавших в ответ  | integer  |
| ИД отчета о регистрации/перерегистрации  | integer  |
| Тип отчета  | enum:  - Registration – Отчет о регистрации  - ReRegistration – Отчет о перерегистрации  |
| Дата из отчета о регистрации/перерегистрации  | datetime  |
| Дата 	получения 	отчета 	о  регистрации/перерегистрации ЛК ККТ  | datetime  |
| Модель ККТ  | string  |
| Регистрационный номер ККТ  | string  |
| Заводской номер ККТ  | string  |
| Номер ФН  | string  |
| **Поле ** | **Тип ** |
| Наименование торговой точки  | string  |
| Статус регистрации ККТ в ФНС  | enum:  - Registered - Зарегистрирована в ФНС  - RegistrationNotCompleted - Регистрация в ФНС не завершена  - NotRegistered - Не зарегистрирована в ФНС  |

       3.11.2 Подтверждение полученных «Отчетов о регистрации/перерегистрации» 

Метод 	предназначен 	для 	массового 	подтверждения 	полученных 	«Отчетов 	о регистрации/перерегистрации». 

Метод синхронный. Если среди переданных ИД отчета о регистрации/перерегистрации не найден, метод 	возвращает 	JSON 	ответ, 	со 	списком 	всех 	переданных 	ИД 	отчетов 	о регистрации/перерегистрации с результатом их обработки. Формат ответа описывается схемой «DraftAccept\_Response.jsonscheme» (Приложение №10) 

**HTTP-запрос: **

HTTP-Method: POST 

| **Адрес запроса (URI) ** |
| - |
| https://\<server\>.taxcom.ru/API/v2/DraftAccept  |
| **Заголовок запроса ** |
| Session-Token  | Маркер временного доступа  *Необязательный параметр (не передается, если используется пара Integration-Token/Integrator-ID) * |
| Content-Type  | application/json  |
| **Тело запроса ** |
| Данные для подтверждения отчета о регистрации/перерегистрации. Описывается схемой «DraftAccept\_Request.jsonscheme» (Приложение №10).  |

** **

**Данные в запросе: **

| **Поле ** | **Тип ** |
| - | - |
| ИД отчета о регистрации/перерегистрации  | integer  |
| Тип отчета  | enum:  - Registration – Отчет о регистрации  - ReRegistration – Отчет о перерегистрации  |
| Модель ККТ  | string  *Необходимо указать Модель ККТ * |
| Название ККТ  | string  *Необязательное поле (если не передать, то в качестве названия будет использован заводской номер ККТ)*  |
| Дата активации ФН  | datetime  *Необязательное 	поле 	для 	отчетов 	о перерегистрации (если не указывать, то будет использоваться 	"Дата 	из 	отчета 	о перерегистрации") * |
| **Поле ** | **Тип ** |
| Срок действия ФН  | string  *Необходимо передать значение «13», «15» или «36» * |
| ID (GUID) торговой точки  | string  *Необязательное поле (при указании id (guid) существующей торговой точки, ККТ будет помещена в эту торговую точку)*  |
| Способ тарификации ККТ  | enum:  - CD\_Base – Годовой (1 год)  - CD\_Base\_3Years – Годовой (3 года)  - CD\_Active\_200  – 200 активных дней  |
| Код активации  | string  *Необязательное поле (если у Вас есть карта оплаты ККТ, введите код (под защитным слоем)) * |
| Передать ККТ на обслуживание партнеру ОФД (ИНН)  | string  *Необязательное поле (укажите ИНН партнера добавленного в друзья, чтобы данная ККТ сразу перешла к нему на обслуживание)*  |
| Передать ККТ на обслуживание партнеру ОФД (КПП)  | string  *Необязательное поле, требует указания поля ИНН (укажите КПП партнера добавленного в друзья, чтобы данная ККТ сразу перешла к нему на обслуживание)*  |

** **

**Данные в ответе: **

| **Поле ** | **Тип ** |
| - | - |
| ИД отчета о регистрации/перерегистрации  | integer  |
| Дата и время  | Дата формирования ответа в формате: 2017-0320T10:47:00  |
| Результат обработки  | enum:  - Accepted - отчет о регистрации/перерегистрации успешно принят  - FnFactoryNumberAlreadyExists - не принят, ККТ с таким номером ФН уже существует  - KktRegNumberAlreadyExists - не принят, ККТ с таким рег. номером ККТ уже существует  - ModelNameIsMissing - не принят, не заполнено обязательное поле: «Модель ККТ»  - InvalidActivationCode - не принят, не верный код активации  - PartnerNotFound - не принят, не найден партнер в списке партнеров вашей организации  |

  3.12 Отчеты 

       3.12.1 Список смен за период 

Метод предназначен для получения информации о сменах, которые были открыты/закрыты в выбранном периоде. 

Аналогичен сводному отчету по сменам в ЛК Пользователя (раздел «Отчеты»). 

**HTTP-запрос: **

HTTP-Method: POST 

| **Адрес запроса (URI) ** |
| - |
| https://\<server\>.taxcom.ru/API/v2/kktstat/shifts  |
| **Заголовок запроса ** |
| Session-Token  | Маркер временного доступа  |
| Content-Type  | application/json  |
| **Тело запроса ** |
| Описывается схемой «Shifts\_Request.jsonscheme» (Приложение №11).  |

 

** **

**HTTP-ответ: **

JSON-ответ со списком смен. Формат ответа описывается схемой «Shifts\_Response.json» (Приложение №11). 

** **

**Данные в ответе без группировки: **

| **Поле ** | **Описание ** |
| - | - |
| GroupBy  Признак группировки  | string  none – без группировки outlet – группировка по торговой точке dep – группировка по подразделению  |
| Created  Дата ответа  | string  |
| DateOpened  Дата открытия смены  | string  |
| DateClosed  Дата закрытия смены  | string  |
| Shift  Номер смены  | integer  |
| Cashier Кассир  | string  |
| KktName  Название ККТ  | string  |
| KktFactoryNumber Зав. Номер ККТ  | string  |
| KktRegNumber РНМ ККТ  | string  |
| FnFactoryNumber ФН ККТ  | string  |


| **Поле ** | **Описание ** |
| - | - |
| DepartamentName  Название подразделения  | string  |
| DepartamnetCode Код подразделения  | string  |
| OutletName  Название торговой точки  | string  |
| OutletCode  Код торговой точки  | string  |
| RevenueCash  Выручка наличными (руб.)  | number  |
| RevenueCashless  Выручка безналичными (руб.)  | number  |
| Revenue  Выручка (руб.)  | number  |
| IncomeCash  Приход наличными (руб.)  | number  |
| IncomeCard  Приход безналичными (руб.)  | number  |
| IncomePrepayment Приход аванс (руб.)  | number  |
| IncomeCredit  Приход в кредит (руб.)  | number  |
| IncomeExchange  Приход в обмен (руб.)  | number  |
| IncomeTotal  Приход итог (руб.)  | number  |
| NdsFreeSum  Сумма без НДС (руб.)  | number  |
| Nds0Sum  НДС 0% (руб.)  | number  |
| Nds10Sum  НДС 10% (руб.)  | number  |
| Nds18Sum  НДС 18% (руб.)  | number  |
| Nds20Sum  НДС 20% (руб.)  | number  |
| Nds10RatedSum НДС 10/110  (руб.)  | number  |
| Nds18RatedSum НДС 18/118  (руб.)  | number  |
| Nds20RatedSum НДС 20/120  (руб.)  | number  |
| DocumentsCount  Количество документов  | string  |
| AverageDocumentSum  Средний чек (руб.)  | number  |
| IncomeReturnCash  Возврат прихода наличными (руб.)  | number  |


| **Поле ** | **Описание ** |
| - | - |
| IncomeReturnCard  Возврат прихода безналичными (руб.)  | number  |
| IncomeReturnPrepayment  Возврат прихода аванс (руб.)  | number  |
| IncomeReturnCredit  Возврат прихода в кредит (руб.)  | number  |
| IncomeReturnExchange  Возврат прихода в обмен (руб.)  | number  |
| IncomeReturnTotal  Возврат прихода итог (руб.)  | number  |
| ExpenditureCash  Расход наличными (руб.)  | number  |
| ExpenditureCard  Расход безналичными (руб.)  | number  |
| ExpenditurePrepayment Расход аванс (руб.)  | number  |
| ExpenditureCredit  Расход в кредит (руб.)  | number  |
| ExpenditureExchange Расход в обмен (руб.)  | number  |
| ExpenditureTotal  Расход итого (руб.)  | number  |
| ExpenditureReturnTotal  Возврат расхода итог (руб.)  | number  |
| ExpenditureReturnPrepayment Возврат расхода аванс (руб.)  | number  |
| ExpenditureReturnCash  Возврат расхода наличными (руб.)  | number  |
| ExpenditureReturnCard  Возврат расхода безналичными (руб.)  | number  |
| ExpenditureReturnCredit  Возврат расхода в кредит (руб.)  | number  |
| ExpenditureReturnExchange  Возврат расхода в обмен (руб.)  | number  |
| IncomeCorrectionCash  Коррекция прихода наличными (руб.)  | number  |
| IncomeCorrectionCard  Коррекция прихода безналичными (руб.)  | number  |
| IncomeCorrectionPrepayment  Коррекция прихода аванс (руб.)  | number  |
| IncomeCorrectionCredit  Коррекция прихода в кредит (руб.)  | number  |
| IncomeCorrectionExchange  Коррекция прихода в обмен (руб.)  | number  |
| IncomeCorrectionTotal  Коррекция прихода итог (руб.)  | number  |
| ExpenditureCorrectionCash  Коррекция расхода наличными (руб.)  | number  |
| **Поле ** | **Описание ** |
| ExpenditureCorrectionCard  Коррекция расхода безналичными (руб.)  | number  |
| ExpenditureCorrectionPrepayment Коррекция расхода аванс (руб.)  | number  |
| ExpenditureCorrectionCredit  Коррекция расхода в кредит (руб.)  | number  |
| ExpenditureCorrectionExchange  Коррекция расхода в обмен (руб.)  | number  |
| ExpenditureCorrectionTotal  Коррекция расхода итог (руб.)  | number  |

 

 	 

 

**Данные в ответе с группировкой по торговой точке: **

| **Поле ** | **Описание ** |
| - | - |
| GroupBy  | string  none – без группировки outlet – группировка по торговой точке dep – группировка по подразделению  |
| Created  | string  |
| DepartamentName  | string  |
| DepartamnetCode  | string  |
| OutletName  | string  |
| OutletCode  | string  |
| RevenueCash  Выручка наличными (руб.)  | number  |
| RevenueCashless  Выручка безналичными (руб.)  | number  |
| Revenue  Вырчка (руб.)  | number  |
| IncomeCash  Приход наличными (руб.)  | number  |
| IncomeCard  Приход безналичными (руб.)  | number  |
| IncomePrepayment Приход аванс (руб.)  | number  |
| IncomeCredit  Приход в кредит (руб.)  | number  |
| IncomeExchange  Приход в обмен (руб.)  | number  |
| IncomeTotal  Приход итог (руб.)  | number  |
| NdsFreeSum  Сумма без НДС (руб.)  | number  |
| Nds0Sum  НДС 0% (руб.)  | number  |
| Nds10Sum  НДС 10% (руб.)  | number  |
| Nds18Sum  НДС 18% (руб.)  | number  |
| Nds20Sum  НДС 20% (руб.)  | number  |
| Nds10RatedSum НДС 10/110  (руб.)  | number  |
| Nds18RatedSum НДС 18/118  (руб.)  | number  |
| Nds20RatedSum НДС 20/120  (руб.)  | number  |
| DocumentsCount  Количество документов  | string  |
| AverageDocumentSum  | number  |


| **Поле ** | **Описание ** |
| - | - |
| Средний чек (руб.)  |  |
| IncomeReturnCash  Возврат прихода наличными (руб.)  | number  |
| IncomeReturnCard  Возврат прихода безналичными (руб.)  | number  |
| IncomeReturnPrepayment  Возврат прихода аванс (руб.)  | number  |
| IncomeReturnCredit  Возврат прихода в кредит (руб.)  | number  |
| IncomeReturnExchange  Возврат прихода в обмен (руб.)  | number  |
| IncomeReturnTotal  Возврат прихода итог (руб.)  | number  |
| ExpenditureCash  Расход наличными (руб.)  | number  |
| ExpenditureCard  Расход безналичными (руб.)  | number  |
| ExpenditurePrepayment Расход аванс (руб.)  | number  |
| ExpenditureCredit  Расход в кредит (руб.)  | number  |
| ExpenditureExchange Расход в обмен (руб.)  | number  |
| ExpenditureTotal  Расход итого (руб.)  | number  |
| ExpenditureReturnTotal  Возврат расхода итог (руб.)  | number  |
| ExpenditureReturnPrepayment Возврат расхода аванс (руб.)  | number  |
| ExpenditureReturnCash  Возврат расхода наличными (руб.)  | number  |
| ExpenditureReturnCard  Возврат расхода безналичными (руб.)  | number  |
| ExpenditureReturnCredit  Возврат расхода в кредит (руб.)  | number  |
| ExpenditureReturnExchange  Возврат расхода в обмен (руб.)  | number  |
| IncomeCorrectionCash  Коррекция прихода наличными (руб.)  | number  |
| IncomeCorrectionCard  Коррекция прихода безналичными (руб.)  | number  |
| IncomeCorrectionPrepayment  Коррекция прихода аванс (руб.)  | number  |
| IncomeCorrectionCredit  Коррекция прихода в кредит (руб.)  | number  |
| IncomeCorrectionExchange  Коррекция прихода в обмен (руб.)  | number  |
| IncomeCorrectionTotal  | number  |
| **Поле ** | **Описание ** |
| Коррекция прихода итог (руб.)  |  |
| ExpenditureCorrectionCash  Коррекция расхода наличными (руб.)  | number  |
| ExpenditureCorrectionCard  Коррекция расхода безналичными (руб.)  | number  |
| ExpenditureCorrectionPrepayment Коррекция расхода аванс (руб.)  | number  |
| ExpenditureCorrectionCredit  Коррекция расхода в кредит (руб.)  | number  |
| ExpenditureCorrectionExchange  Коррекция расхода в обмен (руб.)  | number  |
| ExpenditureCorrectionTotal  Коррекция расхода итог (руб.)  | number  |

 

**Данные в ответе с группировкой по подразделению: **

| **Поле ** | **Описание ** |
| - | - |
| GroupBy  | string  none – без группировки outlet – группировка по торговой точке dep – группировка по подразделению  |
| Created  | string  |
| DepartamentName  | string  |
| DepartamnetCode  | string  |
| RevenueCash  Выручка наличными (руб.)  | number  |
| RevenueCashless  Выручка безналичными (руб.)  | number  |
| Revenue  Вырчка (руб.)  | number  |
| IncomeCash  Приход наличными (руб.)  | number  |
| IncomeCard  Приход безналичными (руб.)  | number  |
| IncomePrepayment Приход аванс (руб.)  | number  |
| IncomeCredit  Приход в кредит (руб.)  | number  |
| IncomeExchange  Приход в обмен (руб.)  | number  |
| IncomeTotal  Приход итог (руб.)  | number  |
| NdsFreeSum  Сумма без НДС (руб.)  | number  |
| Nds0Sum  НДС 0% (руб.)  | number  |
| Nds10Sum  НДС 10% (руб.)  | number  |
| Nds18Sum  НДС 18% (руб.)  | number  |
| Nds20Sum  НДС 20% (руб.)  | number  |
| Nds10RatedSum НДС 10/110  (руб.)  | number  |
| Nds18RatedSum НДС 18/118  (руб.)  | number  |
| Nds20RatedSum НДС 20/120  (руб.)  | number  |
| DocumentsCount  Количество документов  | string  |
| AverageDocumentSum  Средний чек (руб.)  | number  |
| IncomeReturnCash  Возврат прихода наличными (руб.)  | number  |


| **Поле ** | **Описание ** |
| - | - |
| IncomeReturnCard  Возврат прихода безналичными (руб.)  | number  |
| IncomeReturnPrepayment  Возврат прихода аванс (руб.)  | number  |
| IncomeReturnCredit  Возврат прихода в кредит (руб.)  | number  |
| IncomeReturnExchange  Возврат прихода в обмен (руб.)  | number  |
| IncomeReturnTotal  Возврат прихода итог (руб.)  | number  |
| ExpenditureCash  Расход наличными (руб.)  | number  |
| ExpenditureCard  Расход безналичными (руб.)  | number  |
| ExpenditurePrepayment Расход аванс (руб.)  | number  |
| ExpenditureCredit  Расход в кредит (руб.)  | number  |
| ExpenditureExchange Расход в обмен (руб.)  | number  |
| ExpenditureTotal  Расход итого (руб.)  | number  |
| ExpenditureReturnTotal  Возврат расхода итог (руб.)  | number  |
| ExpenditureReturnPrepayment Возврат расхода аванс (руб.)  | number  |
| ExpenditureReturnCash  Возврат расхода наличными (руб.)  | number  |
| ExpenditureReturnCard  Возврат расхода безналичными (руб.)  | number  |
| ExpenditureReturnCredit  Возврат расхода в кредит (руб.)  | number  |
| ExpenditureReturnExchange  Возврат расхода в обмен (руб.)  | number  |
| IncomeCorrectionCash  Коррекция прихода наличными (руб.)  | number  |
| IncomeCorrectionCard  Коррекция прихода безналичными (руб.)  | number  |
| IncomeCorrectionPrepayment  Коррекция прихода аванс (руб.)  | number  |
| IncomeCorrectionCredit  Коррекция прихода в кредит (руб.)  | number  |
| IncomeCorrectionExchange  Коррекция прихода в обмен (руб.)  | number  |
| IncomeCorrectionTotal  Коррекция прихода итог (руб.)  | number  |
| ExpenditureCorrectionCash  Коррекция расхода наличными (руб.)  | number  |
| **Поле ** | **Описание ** |
| ExpenditureCorrectionCard  Коррекция расхода безналичными (руб.)  | number  |
| ExpenditureCorrectionPrepayment Коррекция расхода аванс (руб.)  | number  |
| ExpenditureCorrectionCredit  Коррекция расхода в кредит (руб.)  | number  |
| ExpenditureCorrectionExchange  Коррекция расхода в обмен (руб.)  | number  |
| ExpenditureCorrectionTotal  Коррекция расхода итог (руб.)  | number  |

 

       3.12.2 Список ККТ с фильтрацией 

Метод предназначен для получения списка ККТ с учетом фильтров. 

Работа методу аналогична работе раздела «Мониторинг» - «ККТ» в ЛК. 

**HTTP-запрос: **

HTTP-Method: POST 

| **Адрес запроса (URI) ** |
| - |
| https://\<server\>.taxcom.ru/api/v2/kktstat/kktinfo  |
| **Заголовок запроса ** |
| Session-Token  | Маркер временного доступа  |
| Content-Type  | application/json  |
| **Тело запроса ** |
| Описывается схемой «KKTList\_Request.jsonscheme» (Приложение №11).  |

** **

**HTTP-ответ: **

JSON-ответ со списком ККТ. Формат ответа описывается схемой "KKTList\_Response" (Приложение №11). 

** **

**Данные в ответе: **

| **Поле ** | **Описание ** |
| - | - |
| Created  Дата ответа  | string  |
| PageCount  Количество страниц  | string  *Возвращается 100 элементов на одной странице*  |
| KktName  Название ККТ  | string  |
| KktRegNumber РНМ ККТ  | string  |
| KktFactoryNumber Зав. Номер ККТ  | string  |
| KktModel  Модель ККТ  | string  |


| **Поле ** | **Описание ** |
| - | - |
| FnFactoryNumber ФН ККТ  | string  |  |
| ShiftStatus  Статус смены  | string   | none – нет данных  |
|  |   | open – открыта  |
|  |   | closed – закрыта  |
| KktStatus  Состояние ККТ  | string   | working – Подключена  |
|  |   | hasError – Заканчивается оплата  |
|  |   | blocked – Не оплачена  |
|  |   | deleted – Отключена  |
|  |   | adding – Подключение  |
|  |   | deleting – Отключение  |
|  |   | changeFn – Замена ФН  |
|  |   | rejected – Отклонена  |
| EndDate  Оплачена по  | string  |  |
| NextLicType  Будущая лицензия  | string  |  |
| FnStatus  Состояние ФН  | string   | notactive – Отключен  |
|  |   | active – Активен  |
|  |   | warning – Истекает  |
|  |   | error - Истек  |
| FnRegDate  Дата регистрации ФН  | string  |
| FnMonthsCount Срок действия ФН  | integer  |
| FnExpiredDate  Дата истечения ФН  | string  |
| LastDocumentDate  Последний сеанс связи  | string  |
| LastDocumentStatus Последний документ  | integer  - 1 – Более \*\* суток назад  - 2 – Более \*\* суток назад  *Расчет производится на основании параметров мониторинга Пользователя * |
| OutletId  ИД торговой точки  | string  |
| OutletName  Название торговой точки  | string  |
| OutletCode  Код торговой точки  | string  |
| OutletAddress  Адрес торговой точки  | string  |
| IsSelfService  Признак обслуживания ККТ  | boolean  - True – касса на самообслуживании  - False – касса на обслуживании у партнера  |
| **Поле ** | **Описание ** |
| CtoName  Наименование партнера  | string  |
| CtoInn  ИНН партнера  | string  |
| CtoContactName  ФИО контактного лица  | string  |
| CtoContactPhone  Номер контактного лица  | string  |
| CtoContactEmail  E-mail контактного лица  | string  |

 

 

       3.12.3 Мониторинг показателей ККТ (Dashboard) 

Метод предназначен для получения информации о количестве ККТ, имеющих различные проблемы в работе. 

Статусы рассчитываются по доступным Пользователю ККТ и переданным параметрам. 

**HTTP-запрос: **

HTTP-Method: POST 

| **Адрес запроса (URI) ** |
| - |
| https://\<server\>.taxcom.ru/API/v2/kktstat/dashboard  |
| **Заголовок запроса ** |
| Session-Token  | Маркер временного доступа  |
| Content-Type  | application/json  |
| **Тело запроса ** |
| Описывается схемой «Dashboard\_Request.jsonscheme» (Приложение №11).  |
|   |

**HTTP-ответ: **

JSON-ответ со списком ККТ, разделенным по показателям. Формат ответа описывается схемой «Dashboard\_Response» (Приложение №11). 

**Данные в ответе: **

| **Поле ** | **Описание ** |
| - | - |
| KktCount  Количество ККТ  | integer  |
| OutletCount  Количество торговых точек  | integer  |
| ShiftInvalid  Количество ККТ, у которых смена открыта больше 24 часов  | integer  |
| NoDocumentWarning  Количество ККТ, у которых нет документов больше \*\* дней  | integer  |
| NoDocumentError  Количество ККТ, у которых нет документов больше \*\* дней  | integer  |
| KktWarning  Количество ККТ, у которых истекает срок действия тарифа  | integer  |
| KktError  Количество ККТ, у которых истек срок действия тариф  | integer  |
| FnWarning  Количество ККТ, у которых истекает срок действия ФН  | integer  |
| FnError  Количество ККТ, у которых истек срок действия ФН  | integer  |

 

 

 

 

 

 

 

 

4 Дополнительные методы 

Доступ к дополнительным методам предоставляется по запросу в Такском. 

  4.1 Новые документы 

Метод предназначен для периодического получения новых фискальных документов, которые были приняты ОФД Такском с момента предыдущего запроса, но только за последние 10 суток. Документы, принятые более 10 суток назад, метод не возвращает. 

Поддерживаются следующие типы документов: 

- Отчет об открытии смены 

- Отчет о текущем состоянии расчетов 

- Кассовый чек 

- Кассовый чек коррекции 

- Бланк строгой отчетности 

- Бланк строгой отчетности коррекции 

- Отчет о закрытии смены 

Метод синхронный и возвращает не более 10 000 документов на каждый запрос. Документы сортируются по дате и времени их принятия Такскомом. 

Логика работы с методом следующая: 

1. Выполнить запрос без указания параметра «id», чтобы получить первую партию документов (начиная от полученных 10 суток назад документов). 

2. Выполнять запрос повторно, передавая значение параметра «id» последнего полученного в предыдущем запросе документа, пока метод не вернет последний принятый Такскомом документ. 

3. Выполнять запрос по аналогии с п.2, но уже с требуемой периодичностью (но не чаще, чем 1 раз в минуту). 

Если передан некорректный «id», метод возвращает ошибку 2203 Некорректный ID документа. Если не найдено ни одной ККТ, к которой у пользователя есть доступ, метод возвращает ошибку 3106 Не найдено ни одной ККТ. 

**HTTP-запрос: **

HTTP-Method: GET 

| **Адрес запроса (URI) ** |
| - |
| https://\<server\>.taxcom.ru/API/v2/NewDocuments  |
| **Параметры запроса ** |  |
| an  | Номер договора  *Не обязательный параметр (не передается, если необходимо получить данные из всех личных кабинетов, к которым есть доступ) * |
| id  | ИД последнего полученного ранее документа  *Не обязательный параметр (не передается, если необходимо получить самые ранние доступные в методе документы) * |
| **Заголовок запроса ** |  |
| Session-Token  | Маркер временного доступа  |

**HTTP-ответ: **

JSON ответ со списком документов. Формат ответа описывается схемой NewDocuments\_Response (Приложение №12). 

5 Обработка ошибок 

API Такском-Кассы предусматривает сообщения об ошибках при вызове методов. Ошибка возвращается как JSON сообщение на HTTP-запрос и описывается схемой 

Error\_Response.jsonscheme(Приложение №13) . 

| **Код ** **API  ** | **Код HTTP ** | **Общее описание ** | **Детальная информация ** |
| - | - | - | - |
| 2101  | 401  | Некорректное тело сертификата  |   |
| 2102  | 401  | Ошибка чтения данных сертификата  |   |
| 2103  | 401  | Сертификат отсутствует  |   |
| 2104  | 401  | Сертификат просрочен или еще не вступил в силу  |   |
| 2105  | 401  | Сертификат отозван  |   |
| 2106  | 401  | Сертификат не прошел цепочки доверия  |   |
| 2107  | 401  | Ошибка валидации сертификата  |   |
| 2108  | 401  | Ошибка авторизации  | - Некорректная 	пара логин/пароль  - Не найден номер договора: \{0\}  - Некорректное 	значение параметра Integrator-ID  |
| 2109  | 401  | Истек срок действия маркера доступа  | Требуется повторная авторизация  |
| 2110  | 401  | Не указан маркер временного доступа  |   |
| 2111  | 401  | Недостаточно прав для вызова метода  |   |
| 2112  | 401  | Некорректная пара Integrator-ID/IntegrationToken  |   |
| 2201  | 400  | Некорректный формат запроса  | Список 	ошибок 	через 	точку 	с запятой  |
| 2202  | 415  | Некорректный тип Content-Type  |   |
| 2203  | 400  | Некорректный ID документа  |   |
| 2301  | 400  | Модель ККТ не найдена в реестре  | Модель ККТ: \{0\}  |
| 2302  | 400  | Модель ФН не найдена в реестре  | Модель ФН: \{0\}  |
| **Код ** **API  ** | **Код HTTP ** | **Общее описание ** | **Детальная информация ** |
| 2303  | 400  | Код региона не найден в справочнике  | Код региона: \{0\}  |
| 3101  | 404  | Документ не найден  | Номер ФД: \{0\}  |
| 3102  | 404  | Торговая точка не найдена  | ИД торговой точки: \{0\}  |
| 3103  | 404  | ККТ не найдена  | ККТ с номером ФН: \{0\}  |
| 3104  | 404  | Подразделение не найдено  | ИД подразделения: \{0\}  |
| 3105  | 404  | Смена не найдена  | Номер смены: \{0\}  |
| 3106  | 404  | Не найдено ни одной ККТ  | Недостаточно прав доступа либо метод недоступен для данного договора  |
| 3107  | 404  | Отчет о регистрации/перерегистрации не найден  | ИД 	отчета 	о  регистрации/перерегистрации : \{0\}  |
| 3201  | 403  | ККТ уже существует  |  | ККТ с номером ФН: \{0\}  |
| 3202  | 403  | ККТ уже существует  |  | ККТ с рег. номером ККТ: \{0\}  |
| 3203  | 403  | Отказ 	в 	принятии 	отчета  регистрации/перерегистрации  | о  | Не заполнено обязательное поле: «Модель ККТ»  |
| 3204  | 403  | Отказ 	в 	принятии 	отчета  регистрации/перерегистрации  | о  | Не верный код активации  |
| 3205  | 403  | Отказ 	в 	принятии 	отчета  регистрации/перерегистрации  | о  | Не найден партнер в списке партнеров вашей организации  |
| 3301  | 404  | Ошибка 	поиска 	заявления  регистрацию/перерегистрацию ККТ  | на  | - Заявление на регистрацию ККТ с номером ФН \{0\} не найдено  - Заявление на перерегистрацию ККТ с номером ФН \{0\} не найдено  - ККТ с номером ФН \{0\} не присвоен РНМ  - Для ККТ с номером ФН \{0\} не получена карточка регистрации  |
| 3302  | 404  | ККТ не найдена в реестре  |  | ККТ с заводским номером \{0\} и кодом модели \{0\}   |
| 3303  | 404  | ККТ не найдена в реестре  |  | ККТ с регистрационным номером  \{0\} и ИНН \{0\}   |
| 3304  | 404  | ФН не найден в реестре  |  | ФН с заводским номером: \{0\}  |
| 5101  | 500  | Внутренняя ошибка сервера  |  |   |
| 5102  | 500  | Необрабатываемое исключение  |  | Обратитесь к разработчику  |

6 Адреса серверов 

| Промышленный сервер  | api-lk-ofd.taxcom.ru  |
| - | - |
| Тестовый сервер  | api-tlk-ofd.taxcom.ru  |

 
