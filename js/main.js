const AGE_STEPS = {
  female: {
    // пенсия 58
    22: [6, 6, 6, 6, 6, 6],   // 36 → 22 + 36 = 58
    35: [4, 4, 4, 4, 4, 3],   // 23 → 35 + 23 = 58
    50: [2, 2, 1, 1, 1, 1]    // 8  → 50 + 8  = 58
  },
  male: {
    // пенсия 63
    22: [7, 7, 7, 7, 7, 6],   // 41 → 22 + 41 = 63
    35: [5, 5, 5, 5, 4, 4],   // 28 → 35 + 28 = 63
    50: [3, 2, 2, 2, 2, 2]    // 13 → 50 + 13 = 63
  }
};

const PENSION_AGE = {
  female: 58,
  male:   63
};

const FIN_MODEL = {
  inflation: 0.06,        // инфляция 6% в год (для наличных)
  normRate: 0.04,         // НОРМА ДОХОДНОСТИ 
  refRate: 0.0925,          // СТАВКА РЕФИНАНСИРОВАНИЯ 
  bonusRate: 0.00,        // СРЕДНИЙ СТРАХОВОЙ БОНУС (например, 2% годовых)
  taxDeduction: 0.13,
   
};

window.GAME_STATE = {
  gender: null,           
  genderLabel: '', 
  age: null,
  ageLabel: '',
  mythIndex: 0,   
  myths: null,         
  useMyths2: false,       
  steps: [],            
  pensionAge: 63,
  startCapital: 200,
  currentCapital: 200,
  realCapital: 200,
  insuranceCapital: 0,
  lastBonus: 0,
  lastQuestion: null,      
  lastAnswerCorrect: false,  
  dnps: {
  active: false,
  startAge: null,

  monthlyPersonal: 0,
  monthlyState: 0,
  monthlyTotal: 0,

  rate: FIN_MODEL.refRate,

  capital: 0,
  personalContributions: 0,
  stateContributions: 0,
  investmentIncome: 0,
  taxDeduction: 0,

  elapsedMonths: 0,
  remainingYears: 0
}       
};



const MONEY_OPTIONS = [100, 150, 200, 250, 300, 350];

// Случайное число из массива
function randomMoney() {
  return MONEY_OPTIONS[Math.floor(Math.random() * MONEY_OPTIONS.length)];
}



function pluralYears(n) {
  const mod10  = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return n + ' год';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return n + ' года';
  return n + ' лет';
}


// =====================================================
// МИФЫ (6 штук)
// =====================================================
const MYTHS = [
  //  1. Наличка безопаснее 
  {
    id: "myth1",
    number: "МИФ 01",
    title: "МИФ 01 · НАЛИЧКА БЕЗОПАСНЕЕ",
    heading: "Наличка безопаснее",
    info: "Наличные теряют покупательную способность из-за инфляции. Гарантированная норма доходности по договору страхования (6% BYN) позволяет деньгам расти, а конкретные сроки и условия выплат зависят от договора.",
    questions: {
      q1: {
        description: "Тебе {age} . Ты решил откладывать {money} BYN в месяц. Но деньги лежат «под рукой», и каждый раз появляется соблазн их потратить: то на технику, то на отдых. Друг говорит: «Держи наличные, в любой момент потратишь».",
        question: "Что ты выберешь?",
        options: [
          { text: "Оставить наличными", isCorrect: false },
          { text: "Оформить накопительное страхование", isCorrect: true }
        ]
      },
      q2: {
        description: "Тебе {age} . Ты планируешь откладывать {money} BYN в месяц наличными. Ты знаешь, что цены растут, но знакомый говорит: «Инфляция небольшая, переживём. Зато деньги под рукой».",
        question: "Какое решение примешь?",
        options: [
          { text: "Оставить как есть, наличными", isCorrect: false },
          { text: "Оформить накопительное страхование (доходность 6% BYN)", isCorrect: true }
        ]
      },
      q3: {
        description: "Тебе {age} . У тебя есть возможность откладывать {money} BYN в месяц. Ты выбираешь: просто положить в банк или оформить накопительное страхование. В банке дают 3%, а в «Стравите» предлагают 6% BYN.",
        question: "С чего проще начать?",
        options: [
          { text: "Положить в банк (3%)", isCorrect: false },
          { text: "Оформить накопительное страхование (6% + защита)", isCorrect: true }
        ]
      }
    }
  },

  //  2. Я молодой 
  {
    id: "myth5",
    number: "МИФ 02",
    title: "МИФ 02 · Я МОЛОДОЙ, МНЕ СТРАХОВКА НЕ НУЖНА",
    heading: "Я молодой, мне страховка не нужна",
    info: "Чем раньше вы начинаете, тем дольше доходность (6% BYN) начисляется на уже накопленные деньги. Начать в 25 лет и платить 30 лет выгоднее, чем начать в 40 и платить 20 лет, даже если во втором случае взнос больше.",
    questions: {
      q1: {
        description: "Тебе {age}. Ты слышал про накопительное страхование, но думаешь: «Я ещё молодой. Вот исполнится 40, тогда и начну копить на старость — откладывать по {money} в месяц». Друг поддерживает: «Конечно, гуляй пока молодой, успеешь ещё накопить».",
        question: "Что ты выберешь?",
        options: [
          { text: "Согласиться, начать позже", isCorrect: false },
          { text: "Оформить сейчас (пока время работает на меня)", isCorrect: true }
        ]
      },
      q2: {
        description: "Тебе {age} . Ты прикинул, что можешь откладывать всего {money} BYN в месяц. Знакомый смеется: «Что такое {money} BYN? На такие деньги даже телефон не купишь. Копи сразу миллионы, а эти копейки не имеют смысла».",
        question: "Что ты выберешь?",
        options: [
          { text: "Согласиться, не начинать с малого", isCorrect: false },
          { text: "Оформить накопительное страхование (даже 50 BYN/мес с годами дадут результат)", isCorrect: true }
        ]
      },
      q3: {
        description: "Тебе {age}. Друзья зовут на выходные, в планах — поездки и покупки. Ты слышишь про накопительное страхование, но думаешь: «Это для взрослых, у которых уже есть семья и ипотека. Мне ещё рано забивать голову такими серьёзными вещами — вот будет 35, тогда и начну откладывать по {money} в месяц».",
        question: "Что ты выберешь?",
        options: [
          { text: "Согласиться, «еще рано»", isCorrect: false },
          { text: "Оформить сейчас (пока время работает на меня)", isCorrect: true }
        ]
      }
    }
  },

  //  3. Налоги всё съедят
  {
    id: "myth2",
    number: "МИФ 03",
    title: "МИФ 03 · НАЛОГИ ВСЁ СЪЕДЯТ",
    heading: "Налоги всё съедят",
    info: "Взносы по договору накопительного страхования жизни освобождены от подоходного налога. Кроме того, вы можете вернуть 13% от уплаченных взносов через социальный налоговый вычет. Достаточно один раз написать заявление и принести копию договора в бухгалтерию по месту работы — возврат будет приходить вместе с зарплатой каждый месяц.",
    questions: {
      q1: {
        description: "Тебе {age} . Ты получаешь зарплату, с которой и так удерживают налоги. Ты хочешь откладывать {money} BYN в месяц. Знакомый отговаривает: «Не связывайся с этими договорами, там налоговая потом всё выпишет, ещё и должен останешься».",
        question: "Что ты выберешь?",
        options: [
          { text: "Послушать знакомого, оставить деньги на руках", isCorrect: false },
          { text: "Оформить накопительное страхование (6% BYN + вычет 13%)", isCorrect: true }
        ]
      },
      q2: {
        description: "Тебе {age} . Ты хочешь купить новый телефон, но решил подождать и откладывать {money} BYN в месяц. Друг смеется: «Смысл копить? Инфляция съест, а налоговая еще и с процентов сдерет! Купи в рассрочку, и не парься».",
        question: "Что ты выберешь?",
        options: [
          { text: "Купить в рассрочку, не копить", isCorrect: false },
          { text: "Откладывать через накопительное страхование (доход без налогов)", isCorrect: true }
        ]
      },
      q3: {
        description: "Тебе {age} . Ты готов откладывать {money} BYN в месяц. Друг говорит: «Эти налоговые вычеты — сплошная морока. Я в прошлом году пытался вернуть за лечение: собрал кучу справок, отстоял очередь в налоговой, а в итоге получил копейки. С этими страховками будет еще хуже, не трать время».",
        question: "Что ты выберешь?",
        options: [
          { text: "Согласиться: оставить деньги на руках, без оформления и без мороки", isCorrect: false },
          { text: "Оформить договор накопительного страхования и подать заявление прямо в бухгалтерию", isCorrect: true }
        ]
      }
    }
  },

  //  4. Пенсия — вопрос после 50 
  {
    id: "myth3",
    number: "МИФ 04",
    title: "МИФ 04 · ПЕНСИЯ — ВОПРОС ПОСЛЕ 50",
    heading: "Пенсия — вопрос после 50",
    info: "Участвовать в ДНПС можно, если до пенсии осталось не менее 3 лет и 2 месяцев. В программе государство удваивает взнос при тарифе от 1 до 3%. Чем раньше вы начинаете, тем дольше работает этот механизм.",
    questions: {
      q1: {
        description: "Тебе {age} . Ты слышал про программу ДНПС, где государство удваивает взнос, если откладывать 1–3% от зарплаты. Но думаешь: «До пенсии ещё далеко, начну ближе к 50, успею». Коллега говорит: «Вот в 50 и займёшься, сейчас о другом голова болит».",
        question: "Что ты выберешь?",
        options: [
          { text: "Согласиться, начать ближе к 50", isCorrect: false },
          { text: "Оформить ДНПС сейчас (государство удвоит взнос)", isCorrect: true }
        ]
      },
      q2: {
        description: "Тебе {age} . Ты знаешь, что в ДНПС государство добавляет свои деньги. Друг говорит: «Какая разница, когда начинать? Государство всё равно удвоит. Начну в 45 — тоже получу добавку».",
        question: "Что ты выберешь?",
        options: [
          { text: "Отложить, «государство всё равно добавит»", isCorrect: false },
          { text: "Оформить сейчас, чтобы государство добавляло дольше", isCorrect: true }
        ]
      },
      q3: {
        description: "Тебе {age} . У тебя есть планы: машина, ремонт, путешествия. Ты думаешь: «Пенсия — это для тех, кому за 50. Мне сейчас важнее другие цели». Знакомый поддерживает: «Вот разбогатеешь — тогда и начнёшь».",
        question: "Что ты выберешь?",
        options: [
          { text: "Подождать, пока появятся свободные деньги", isCorrect: false },
          { text: "Оформить с минимальным тарифом 1% сейчас", isCorrect: true }
        ]
      }
    }
  },

  //  5. Страхование — только при травме или смерти 
  {
    id: "myth4",
    number: "МИФ 05",
    title: "МИФ 05 · СТРАХОВАНИЕ — ТОЛЬКО ПРИ ТРАВМЕ ИЛИ СМЕРТИ",
    heading: "Страхование — только при травме или смерти",
    info: "Накопительное страхование — это «два в одном». В любом договоре обязательным является случай «достижение возраста» — вы гарантированно получаете накопленную сумму с доходностью 6% BYN при жизни, по окончании срока. А защита от травм, болезней или смерти — это дополнительные риски, которые вы подключаете по желанию.",
    questions: {
      q1: {
        description: "Тебе {age}. Ты здоров, полон сил. Знакомый говорит: «Зачем тебе это страхование за {money} в месяц? Ты же не собираешься ломать ноги или болеть. Это просто выброшенные деньги на случай, который вряд ли произойдёт».",
        question: "Что ты выберешь?",
        options: [
          { text: "Согласиться, не оформлять", isCorrect: false },
          { text: "Оформить накопительное страхование (накопление + защита)", isCorrect: true }
        ]
      },
      q2: {
        description: "Тебе {age}. Ты думаешь: «Если и брать страхование, то только чтобы защитить себя от травм — скажем, за {money} в месяц. А копить я и сам могу». Друг поддерживает: «Бери только рисковую часть, накопления тебе ни к чему».",
        question: "Что ты выберешь?",
        options: [
          { text: "Отказаться, раз нельзя только защиту", isCorrect: false },
          { text: "Оформить (накопление всё равно будет, и это плюс)", isCorrect: true }
        ]
      },
      q3: {
        description: "Тебе {age} . Ты активный человек. Коллега говорит: «Зачем тебе защита от травм? Сломал руку — гипс на месяц, и всё. Не стоит из-за этого оформлять бумажки. Да и копить по {money} BYN в месяц — так, на мороженое».",
        question: "Что ты выберешь?",
        options: [
          { text: "Согласиться, травмы — ерунда", isCorrect: false },
          { text: "Оформить (защита на время больничного + накопления)", isCorrect: true }
        ]
      }
    }
  },

  //  6. Досрочно заберу — верну всё 
  {
    id: "myth6",
    number: "МИФ 06",
    title: "МИФ 06 · ДОСРОЧНО ЗАБЕРУ — ВЕРНУ ВСЁ",
    heading: "Досрочно заберу — верну всё",
    info: "Досрочное расторжение — это всегда потеря. Выкупная сумма (то, что выплачивает «Стравита» при расторжении) обычно меньше суммы уплаченных взносов. Плюс, если вы пользовались налоговым вычетом 13%, его придётся вернуть государству.",
    questions: {
      q1: {
        description: "Тебе {age} . Ты оформляешь накопительное страхование и думаешь: «Это же мои деньги. Если мне срочно понадобятся {money} BYN, я просто приду и заберу свои накопления, как из банка. Ничего не потеряю».",
        question: "Что ты выберешь?",
        options: [
          { text: "Оформить с мыслью «заберу в любой момент»", isCorrect: false },
          { text: "Оформить как долгосрочный инструмент (понимая, что забрать досрочно — невыгодно)", isCorrect: true }
        ]
      },
      q2: {
        description: "Тебе {age} . Ты оформляешь договор на 5 лет с взносом {money} BYN в месяц. Друг говорит: «Зачем тебе 5 лет ждать? Через 2 года накопишь немного, расторгнешь договор, заберешь деньги и купишь себе технику. И накопления были, и вещь получил».",
        question: "Что ты выберешь?",
        options: [
          { text: "Согласиться, так и сделать", isCorrect: false },
          { text: "Оформить и не трогать до конца срока (иначе потеряю деньги)", isCorrect: true }
        ]
      },
      q3: {
        description: "Тебе {age} . Ты платишь {money} BYN в месяц. На работе задерживают зарплату, и ты думаешь: «Зачем я плачу эти взносы? Заберу деньги, пока они вообще не пропали. Потрачу на текущие нужды».",
        question: "Что ты выберешь?",
        options: [
          { text: "Расторгнуть договор (забрать деньги)", isCorrect: false },
          { text: "Продолжать платить или взять финансовые каникулы", isCorrect: true }
        ]
      }
    }
  }
];

const MYTHS2 = [
  //  1. Наличка безопаснее (возраст 50)
  {
    id: "myth1",
    number: "МИФ 01",
    title: "МИФ 01 · НАЛИЧКА БЕЗОПАСНЕЕ",
    heading: "Наличка безопаснее",
    info: "Наличные теряют покупательную способность из-за инфляции. Гарантированная норма доходности по договору страхования (6% BYN) позволяет деньгам расти, а конкретные сроки и условия выплат зависят от договора.",
    questions: {
      q1: {
        description: "Тебе {age}. Ты решил откладывать {money} BYN в месяц. Деньги лежат дома «под рукой», и каждый раз находится причина их потратить: то на ремонт, то на подарки внукам. Знакомый говорит: «Зачем тебе эти договоры? Наличные всегда при тебе, в любой момент достанешь».",
        question: "Что ты выберешь?",
        options: [
          { text: "Оставить наличными", isCorrect: false },
          { text: "Оформить накопительное страхование (6% BYN)", isCorrect: true }
        ]
      },
      q2: {
        description: "Тебе {age}. Ты планируешь откладывать {money} BYN в месяц наличными. Ты знаешь, что цены растут, но сосед говорит: «Инфляция небольшая, переживём. Зато деньги под рукой, и никто ими не распоряжается».",
        question: "Какое решение примешь?",
        options: [
          { text: "Оставить как есть, наличными", isCorrect: false },
          { text: "Оформить накопительное страхование (доходность 6% BYN)", isCorrect: true }
        ]
      }
    }
  },

  //  2. В моём возрасте уже не начинают (возраст 51)
  {
    id: "myth5",
    number: "МИФ 02",
    title: "МИФ 02 · В МОЁМ ВОЗРАСТЕ УЖЕ НЕ НАЧИНАЮТ",
    heading: "В моём возрасте уже не начинают",
    info: "Чем раньше вы начинаете, тем дольше доходность (6% BYN) начисляется на уже накопленные деньги. Начать в 25 лет и платить 30 лет выгоднее, чем начать в 40 и платить 20 лет, даже если во втором случае взнос больше.",
    questions: {
      q1: {
        description: "Тебе {age}. Ты слышал про накопительное страхование, но думаешь: «Мне уже {age}, в таком возрасте уже не начинают копить. Это для тех, кому 30. Вот если бы я начал раньше — другое дело, а сейчас уже смысла нет». Друг поддерживает: «Да, в твои годы уже поздно начинать, живи на то, что есть».",
        question: "Что ты выберешь?",
        options: [
          { text: "Согласиться, в моём возрасте уже поздно", isCorrect: false },
          { text: "Оформить сейчас (до пенсии ещё есть время, и оно работает на меня)", isCorrect: true }
        ]
      },
      q2: {
        description: "Тебе {age}. Ты прикинул, что можешь откладывать {money} BYN в месяц. Знакомый смеётся: «Что такое {money} BYN? За оставшиеся до пенсии годы ты накопишь смешную сумму. В твоём возрасте уже не начинают, лучше потрать на себя сейчас».",
        question: "Что ты выберешь?",
        options: [
          { text: "Согласиться, не начинать с малого в моём возрасте", isCorrect: false },
          { text: "Оформить накопительное страхование (даже 100 BYN/мес с годами дадут результат)", isCorrect: true }
        ]
      }
    }
  },

  //  3. Налоги всё съедят (возраст 53)
  {
    id: "myth2",
    number: "МИФ 03",
    title: "МИФ 03 · НАЛОГИ ВСЁ СЪЕДЯТ",
    heading: "Налоги всё съедят",
    info: "Взносы по договору накопительного страхования жизни освобождены от подоходного налога. Кроме того, вы можете вернуть 13% от уплаченных взносов через социальный налоговый вычет. Достаточно один раз написать заявление и принести копию договора в бухгалтерию по месту работы — возврат будет приходить вместе с зарплатой каждый месяц.",
    questions: {
      q1: {
        description: "Тебе {age}. Ты получаешь зарплату, с которой и так удерживают налоги. Ты хочешь откладывать {money} BYN в месяц. Знакомый отговаривает: «Не связывайся с этими договорами, там налоговая потом всё выпишет, ещё и должен останешься».",
        question: "Что ты выберешь?",
        options: [
          { text: "Послушать знакомого, оставить деньги на руках", isCorrect: false },
          { text: "Оформить накопительное страхование (6% BYN + вычет 13%)", isCorrect: true }
        ]
      },
      q2: {
        description: "Тебе {age}. Ты готов откладывать {money} BYN в месяц. Друг говорит: «Эти налоговые вычеты — сплошная морока. Я в прошлом году пытался вернуть за лечение: собрал кучу справок, отстоял очередь в налоговой, а в итоге получил копейки. С этими страховками будет ещё хуже, не трать время».",
        question: "Что ты выберешь?",
        options: [
          { text: "Согласиться: оставить деньги на руках, без оформления и без мороки", isCorrect: false },
          { text: "Оформить договор накопительного страхования и подать заявление прямо в бухгалтерию", isCorrect: true }
        ]
      }
    }
  },

  //  4. Уже поздно заниматься пенсией (возраст 55)
  {
    id: "myth3",
    number: "МИФ 04",
    title: "МИФ 04 · УЖЕ ПОЗДНО ЗАНИМАТЬСЯ ПЕНСИЕЙ",
    heading: "Уже поздно заниматься пенсией",
    info: "Участвовать в ДНПС можно, если до пенсии осталось не менее 3 лет и 2 месяцев. В программе государство удваивает взнос при тарифе от 1 до 3%. Чем раньше вы начинаете, тем дольше работает этот механизм.",
    questions: {
      q1: {
        description: "Тебе {age}. Ты слышал про программу ДНПС, где государство удваивает взнос, если откладывать 1–3% от зарплаты. Но думаешь: «Мне уже {age}, до пенсии рукой подать. Поздно начинать, всё равно ничего не успею накопить». Коллега говорит: «Да, в твоём возрасте уже поздно, не начинай».",
        question: "Что ты выберешь?",
        options: [
          { text: "Согласиться, уже поздно", isCorrect: false },
          { text: "Оформить ДНПС сейчас (до пенсии ещё есть время, и государство удвоит взнос)", isCorrect: true }
        ]
      },
      q2: {
        description: "Тебе {age}. Ты знаешь, что в ДНПС государство добавляет свои деньги. Друг говорит: «Какая разница, когда начинать? Всё равно уже поздно. За оставшиеся годы ничего существенного не накопишь».",
        question: "Что ты выберешь?",
        options: [
          { text: "Отложить, «всё равно уже поздно»", isCorrect: false },
          { text: "Оформить сейчас, чтобы государство добавляло как можно дольше", isCorrect: true }
        ]
      }
    }
  },

  //  5. Страхование — только при травме или смерти (возраст 57)
  {
    id: "myth4",
    number: "МИФ 05",
    title: "МИФ 05 · СТРАХОВАНИЕ — ТОЛЬКО ПРИ ТРАВМЕ ИЛИ СМЕРТИ",
    heading: "Страхование — только при травме или смерти",
    info: "Накопительное страхование — это «два в одном». В любом договоре обязательным является случай «достижение возраста» — вы гарантированно получаете накопленную сумму с доходностью 6% BYN при жизни, по окончании срока. А защита от травм, болезней или смерти — это дополнительные риски, которые вы подключаете по желанию.",
    questions: {
      q1: {
        description: "Тебе {age}. Ты здоров, полон сил. Знакомый говорит: «Зачем тебе это страхование за {money} в месяц? Ты же не собираешься ломать ноги или болеть. Это просто выброшенные деньги на случай, который вряд ли произойдёт».",
        question: "Что ты выберешь?",
        options: [
          { text: "Согласиться, не оформлять", isCorrect: false },
          { text: "Оформить накопительное страхование (накопление + защита)", isCorrect: true }
        ]
      },
      q2: {
        description: "Тебе {age}. Ты думаешь: «Если и брать страхование, то только чтобы защитить себя от травм — скажем, за {money} в месяц. А копить я и сам могу». Друг поддерживает: «Бери только рисковую часть, накопления тебе ни к чему».",
        question: "Что ты выберешь?",
        options: [
          { text: "Отказаться, раз нельзя только защиту", isCorrect: false },
          { text: "Оформить (накопление всё равно будет, и это плюс)", isCorrect: true }
        ]
      }
    }
  },

  //  6. Досрочно заберу — верну всё (возраст 59)
  {
    id: "myth6",
    number: "МИФ 06",
    title: "МИФ 06 · ДОСРОЧНО ЗАБЕРУ — ВЕРНУ ВСЁ",
    heading: "Досрочно заберу — верну всё",
    info: "Досрочное расторжение — это всегда потеря. Выкупная сумма (то, что выплачивает «Стравита» при расторжении) обычно меньше суммы уплаченных взносов. Плюс, если вы пользовались налоговым вычетом 13%, его придётся вернуть государству.",
    questions: {
      q1: {
        description: "Тебе {age}. Ты оформляешь накопительное страхование и думаешь: «Это же мои деньги. Если мне срочно понадобятся {money} BYN, я просто приду и заберу свои накопления, как из банка. Ничего не потеряю».",
        question: "Что ты выберешь?",
        options: [
          { text: "Оформить с мыслью «заберу в любой момент»", isCorrect: false },
          { text: "Оформить как долгосрочный инструмент (понимая, что забрать досрочно — невыгодно)", isCorrect: true }
        ]
      },
      q2: {
        description: "Тебе {age}. Ты оформляешь договор на 5 лет с взносом {money} BYN в месяц. Друг говорит: «Зачем тебе 5 лет ждать? Через 2 года накопишь немного, расторгнешь договор, заберёшь деньги и купишь себе технику. И накопления были, и вещь получил».",
        question: "Что ты выберешь?",
        options: [
          { text: "Согласиться, так и сделать", isCorrect: false },
          { text: "Оформить и не трогать до конца срока (иначе потеряю деньги)", isCorrect: true }
        ]
      }
    }
  }
];



// Текущий миф
function currentMyth() {
   const arr = GAME_STATE.myths || MYTHS;
  return arr[GAME_STATE.mythIndex] || arr[0];
}

function updateMythHeader() {
  const myth = currentMyth();

  const eyebrow = document.querySelector('#screen-pick-card .intro .eyebrow');
  if (eyebrow) eyebrow.textContent = myth.number;

  const h1 = document.querySelector('#screen-pick-card .intro h1');
  if (h1) h1.textContent = myth.heading;
}



function buildCalcData(monthly, years) {
  const m = monthly;
  const y = years;
  const n = y * 12;

  //  Наличные 
  const nominal = m * n;
 let real = 0;

  for (let month = 1; month <= n; month++) {

    const remainingMonths = n - month;

    const inflationFactor = Math.pow(1 + FIN_MODEL.inflation,  remainingMonths / 12
    );

    real += m / inflationFactor;
  }

  real = Math.round(real);

  const loss = nominal - real;

  //  Страхование (капитализация ежемесячно)
  const totalRate = FIN_MODEL.normRate + FIN_MODEL.bonusRate; // 2% + 0 + 2% = 4%
  const i = totalRate / 12; // переводим в месячную ставку
  
  // Считаем будущую стоимость (аннуитет)
  const fv = Math.round(m * (Math.pow(1 + i, n) - 1) / i);
  
  // Доход (капитализация) - это то, что набежало сверх взносов
  const cap = fv - nominal;
  
  // Итоговая страховая сумма
  const total = fv; 
  
  // 3. Налоговый вычет (13% от годовых взносов, умноженные на года)
  const taxDeduction = Math.round(m * 12 * FIN_MODEL.taxDeduction * y);

 return { monthly: m, years: y,  months: n, nominal, real, loss,  fv, cap, bonus: 0,  total: fv,  taxDeduction  };
}


// =====================================================
// ДНПС — РАСЧЁТ
// =====================================================

// Активация ДНПС на 4-м мифе
function activateDnps(monthlyPersonal) {
  if (GAME_STATE.dnps.active) return;

  const monthlyState = monthlyPersonal;

  GAME_STATE.dnps = {
    active: true,

    startAge: GAME_STATE.age,

    monthlyPersonal: monthlyPersonal,
    monthlyState: monthlyState,
    monthlyTotal: monthlyPersonal + monthlyState,

    rate: FIN_MODEL.refRate,

    capital: 0,
    personalContributions: 0,
    stateContributions: 0,
    investmentIncome: 0,
    taxDeduction: 0,

    elapsedMonths: 0,
    remainingYears: GAME_STATE.pensionAge - GAME_STATE.age
  };
   accrueDnps(currentStepYears());
   
}


// Начисление взносов и доходности за определённое количество лет
function accrueDnps(years) {
  const d = GAME_STATE.dnps;

  if (!d.active || years <= 0) return;

  const months = Math.round(years * 12);
  const monthlyRate = d.rate / 12;

  for (let i = 0; i < months; i++) {

    // Доходность на ранее накопленный капитал
    const income = d.capital * monthlyRate;

    d.capital += income;

    // Личный взнос
    d.capital += d.monthlyPersonal;
    d.personalContributions += d.monthlyPersonal;

    // Взнос государства (равен личному)
    d.capital += d.monthlyState;
    d.stateContributions += d.monthlyState;

    // Налоговый вычет — 13% от личного взноса
    d.taxDeduction += d.monthlyPersonal * FIN_MODEL.taxDeduction;

    d.investmentIncome += income;
    d.elapsedMonths++;
  }

  d.remainingYears = Math.max(
    GAME_STATE.pensionAge -
    GAME_STATE.age -
    years,
    0
  );

  // Округление только для отображения не здесь,
  // а при выводе результата.
}


// Получить актуальные результаты ДНПС
function getDnpsResult() {
  const d = GAME_STATE.dnps;

  return {
    active: d.active,

    monthlyPersonal: d.monthlyPersonal,
    monthlyState: d.monthlyState,
    monthlyTotal: d.monthlyTotal,

    personalContributions: d.personalContributions,
    stateContributions: d.stateContributions,

    investmentIncome: d.investmentIncome,
    capital: d.capital,

    taxDeduction: d.taxDeduction,

    elapsedMonths: d.elapsedMonths,
    remainingYears: d.remainingYears
  };
}


let handState = 'idle'; 
let animationFrameId = null;


const HAND_MAX_Y = 120; 
const HAND_MIN_Y = 290;  


let currentY = 250; 
let direction = -1; 
let speed = 2.0;  

// DOM Элементы
const screenWelcome = document.getElementById('screen-welcome');
const btnStartGame = document.getElementById('btn-start-game');
const screenChooseGender = document.getElementById('screen-choose-gender');
const btnGoGender        = document.getElementById('btn-go-gender');
const genderButtons      = document.querySelectorAll('#screen-choose-gender .opt');
const screenChooseHero = document.getElementById('screen-choose-hero'); 
const btnGo            = document.getElementById('go');              
const optButtons       = document.querySelectorAll('#screen-choose-hero .opt');
const screenStartCapital = document.getElementById('screen-start-capital');
const btnStartMyths      = document.getElementById('btn-start-myths');
const screenPickCard = document.getElementById('screen-pick-card');
const screenQuestion = document.getElementById('screen-question');
const screenResultLoss = document.getElementById('screen-result-loss'); 
const screenResultWin = document.getElementById('screen-result-win');
const btnPick = document.getElementById('pick');
const handContainer = document.getElementById('hand');
const deck = document.getElementById('deck');
const fingerTip = document.getElementById('finger-tip');
const screenFinal = document.getElementById('screen-final');
const screenSummary = document.getElementById('screen-summary');

const btnAgain = document.getElementById('btn-again');
if (btnAgain) {
  btnAgain.addEventListener('click', function () {
    location.reload();
  });
}

// Прогресс бар
function updateProgressBar(step, delta) {
  const target = step + (delta || 0);

  document.querySelectorAll('.pg').forEach(function (pg) {
    const rect = pg.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const dots  = pg.querySelectorAll('.dot');
    const fill  = pg.querySelector('.fill');
    const thumb = pg.querySelector('.thumb');
    if (!dots.length || !thumb) return;

    const idx = Math.max(0, Math.min(target, dots.length - 1));

    dots.forEach(function (dot, i) {
      dot.classList.toggle('hidden', i < idx);
    });

    const activeDot = dots[idx];
    if (!activeDot) return;

    const dotRect = activeDot.getBoundingClientRect();
    const pgRect  = pg.getBoundingClientRect();
    const dotCenterX = dotRect.left - pgRect.left + dotRect.width / 2;

    thumb.style.left = dotCenterX + 'px';

    if (fill) {
      const firstRect = dots[0].getBoundingClientRect();
      const firstCenterX = firstRect.left - pgRect.left + firstRect.width / 2;
      fill.style.left  = (firstCenterX - 8) + 'px';
      fill.style.width = Math.max(dotCenterX - firstCenterX + 8, 16) + 'px';
    }
  });
}




function showScreen(target) {
  [screenWelcome,screenChooseGender, screenChooseHero, screenStartCapital, screenPickCard].forEach(function (s) {
    if (s) s.style.display = (s === target) ? 'flex' : 'none';
  });
}

// =====================================================
// ЭКРАН ПРИВЕТСТВИЯ → ВЫБОР ПЕРСОНАЖА
// =====================================================
if (btnStartGame) {
  btnStartGame.addEventListener('click', function (e) {
    e.preventDefault(); // если это <a href="#start">, отменяем переход
    showScreen(screenChooseGender);
  });
}

genderButtons.forEach(function (opt) {
  opt.addEventListener('click', function () {
    genderButtons.forEach(function (x) {
      x.setAttribute('aria-checked', x === opt ? 'true' : 'false');
    });

    const gender = opt.dataset.gender;          // 'female' | 'male'
    const label  = gender === 'female' ? 'Женщина' : 'Мужчина';

    GAME_STATE.gender      = gender;
    GAME_STATE.genderLabel = label;
    GAME_STATE.pensionAge  = PENSION_AGE[gender];
    
     if (btnGoGender) {
      btnGoGender.textContent = 'Продолжить';
      btnGoGender.disabled = false;
    }
  });
});


if (btnGoGender) {
   btnGoGender.addEventListener('click', function () {
    if (!GAME_STATE.gender) return;

    // Кнопка возраста — снова неактивна
    if (btnGo) {
      btnGo.textContent = 'Выбери персонажа';
      btnGo.disabled = true;
    }
    // Сброс выбранного возраста
    optButtons.forEach(function (x) {
      x.setAttribute('aria-checked', 'false');
    });

    showScreen(screenChooseHero);
  });
}


// =====================================================
// ВЫБОР ПЕРСОНАЖА → ВЫБОР КАРТОЧКИ
// =====================================================

optButtons.forEach(function (opt) {
  opt.addEventListener('click', function () {
    optButtons.forEach(function (x) {
      x.setAttribute('aria-checked', x === opt ? 'true' : 'false');
    });

    const ageLabel = opt.dataset.age;
    const ageYears = parseInt(opt.dataset.years, 10);

    GAME_STATE.age       = ageYears;
    GAME_STATE.ageLabel  = ageLabel;
    GAME_STATE.mythIndex = 0;

    GAME_STATE.useMyths2 = (ageYears === 50);
    GAME_STATE.myths     = GAME_STATE.useMyths2 ? MYTHS2 : MYTHS;

    const genderSteps = AGE_STEPS[GAME_STATE.gender] || {};
    GAME_STATE.steps  = (genderSteps[ageYears] || []).slice();

    GAME_STATE.currentCapital   = GAME_STATE.startCapital;
    GAME_STATE.realCapital      = GAME_STATE.startCapital;
    GAME_STATE.insuranceCapital = 0;
    GAME_STATE.lastBonus        = 0;

    if (btnGo) {
      btnGo.textContent = 'Продолжить · ' + ageLabel;
      btnGo.disabled = false;
    }
  });
});

// Сколько лет прибавится после текущего мифа
function currentStepYears() {
  return GAME_STATE.steps[GAME_STATE.mythIndex] || 0;
}

// Прибавить шаг, сдвинуть миф, обновить шапку
function advanceMyth() {
  const step = currentStepYears();
    
  

  GAME_STATE.age      += step;
  GAME_STATE.ageLabel  = pluralYears(GAME_STATE.age);
  GAME_STATE.mythIndex = Math.min(GAME_STATE.mythIndex + 1, GAME_STATE.steps.length);

  if (typeof syncAgeLabels === 'function') syncAgeLabels();
}

// Возраст на момент текущего мифа (до прибавки)
function currentAge() {
  return GAME_STATE.age;
}

// Проверка: дошли ли до пенсии
function isPensionReached() {
  return GAME_STATE.age >= GAME_STATE.pensionAge;
}

if (btnGo) {
  btnGo.addEventListener('click', function () {
     if (btnGo.disabled) return;          
    if (!GAME_STATE.age) return; 
    
    showScreen(screenStartCapital);
    syncAgeLabels();
    renderStartCapitalScreen();
    updateProgressBar(0); 
     scheduleOnboarding();
  });
}

if (btnStartMyths) {
  btnStartMyths.addEventListener('click', function () {
    cancelOnboardingSchedule();
    closeOnboarding();

    updateMythHeader(); 
    showScreen(screenPickCard);
    syncAgeLabels();
    
    resetPickCardScreen();
    updateProgressBar(GAME_STATE.mythIndex);
    
  });
}

// =====================================================
// СИНХРОНИЗАЦИЯ ВОЗРАСТА В ШАПКЕ (.stage-row)
// =====================================================
function syncAgeLabels() {
  document.querySelectorAll('.stage-row > div:first-child b').forEach(function (el) {
    el.textContent = GAME_STATE.ageLabel || '—';
  });

  const yearsLeft = GAME_STATE.age
    ? Math.max(GAME_STATE.pensionAge - GAME_STATE.age, 0)
    : '—';
  document.querySelectorAll('.stage-row > div:last-child b').forEach(function (el) {
    el.textContent = (yearsLeft === '—') ? '—' : pluralYears(yearsLeft);
  });
}

// Рендер стартового капитала
function renderStartCapitalScreen() {
  const capital = GAME_STATE.startCapital;

  // Кольцо — одна доля (100% наличные)
  const ringEl = document.getElementById('ring-start-container');
  if (ringEl) {
    ringEl.innerHTML = generateRingSVG([[capital, '#056638']], capital);
  }
  
  const valEl = document.getElementById('start-cash-val');
  if (valEl) valEl.textContent = capital.toLocaleString();
}

// =====================================================
// СБРОС ЭКРАНА ВЫБОРА КАРТОЧКИ
// =====================================================
function resetPickCardScreen() {
 
  deck.classList.remove('is-paused');

  handState = 'idle';
  currentY  = 250;

  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }

  
  handContainer.style.transition = 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)';
  handContainer.style.transform  = 'translateX(-50%) translateY(' + currentY + 'px)';

  btnPick.innerText = 'НАЖМИ, ЧТОБЫ ВЫБРАТЬ';

  document.querySelectorAll('.cardb').forEach(function (c) {
    c.setAttribute('aria-pressed', 'false');
  });
}

// Анимация руки в пределах карточек

function animateHand() {
  if (handState !== 'moving') return;

  currentY += speed * direction;

 
  if (currentY <= HAND_MAX_Y) {
    currentY = HAND_MAX_Y;
    direction = 1; 
  } else if (currentY >= HAND_MIN_Y) {
    currentY = HAND_MIN_Y;
    direction = -1;
  }

  handContainer.style.transform = `translateX(-50%) translateY(${currentY}px)`;
  animationFrameId = requestAnimationFrame(animateHand);
}

// обработка кликов
btnPick.addEventListener('click', () => {

  if (handState === 'idle') {
    //первый клик
    handState = 'moving';
   
    handContainer.style.transition = 'none';
    
    currentY = HAND_MIN_Y;
    direction = -1; 
    handContainer.style.transform = `translateX(-50%) translateY(${currentY}px)`;
    
    btnPick.innerText = "ВЫБРАТЬ ЭТУ КАРТОЧКУ";

    // Запускаем движение
    animateHand();

  } else if (handState === 'moving') {
    // 2 клик
    handState = 'dropping';
    cancelAnimationFrame(animationFrameId);

    
    deck.classList.add('is-paused');

   
    handContainer.style.transition = 'transform 0.3s cubic-bezier(0.22, 1, 0.36, 1)';

    //  точные координаты кончика пальца на экране
    const fingerRect = fingerTip.getBoundingClientRect();
    const targetX = fingerRect.left + fingerRect.width / 2;
    const targetY = fingerRect.top + fingerRect.height / 2;

    //  нахожу карточку через сравнение координат
    const allCards = document.querySelectorAll('.cardb');
    let closestCard = null;
    let minDistance = Infinity;

    allCards.forEach(card => {
      const cardRect = card.getBoundingClientRect();
      const cardCenterX = cardRect.left + cardRect.width / 2;
      const cardCenterY = cardRect.top + cardRect.height / 2;

      const distanceX = Math.abs(cardCenterX - targetX);
      const distanceY = Math.abs(cardCenterY - targetY);

      if (distanceX < minDistance && distanceY < 80) {
        minDistance = distanceX;
        closestCard = card;
      }
    });

    let card = closestCard || allCards[Math.floor(Math.random() * allCards.length)];

    const questionId = card.getAttribute('data-question-id');
const myth = currentMyth();
let selectedQuestion = myth.questions[questionId];

if (!selectedQuestion) {
  const keys = Object.keys(myth.questions);
  const randomKey = keys[Math.floor(Math.random() * keys.length)];
  selectedQuestion = myth.questions[randomKey];
}

card.setAttribute('aria-pressed', 'true');
handContainer.style.transform = `translateX(-50%) translateY(${currentY + 20}px)`;

setTimeout(() => {
  renderQuestionScreen(myth, selectedQuestion);
}, 600);
  }
});

// открытие и заполнение экрана с вопросом
function renderQuestionScreen(mythInfo, questionData) {
  
  document.getElementById('myth-title-text').innerText = mythInfo.title;
 
  const infoEl = document.querySelector('.alt .t-caption');
  if (infoEl) {
    infoEl.innerText = mythInfo.info;
  }

  const moneyValue = randomMoney();
  const yearsStep  = currentStepYears() || 5;

   questionData.calcData = buildCalcData(moneyValue, yearsStep);

  const description = questionData.description
  .replace(/\{age\}/g,   GAME_STATE.ageLabel)
  .replace(/\{money\}/g, moneyValue);

document.getElementById('myth-description-text').innerText = description;
  document.getElementById('myth-question-text').innerText = questionData.question;

  const answersContainer = document.getElementById('answers-container');
  answersContainer.innerHTML = '';

  questionData.options.forEach((option) => {
    const btn = document.createElement('button');
    btn.className = 'opt t-body';
    btn.innerText = option.text;

    btn.addEventListener('click', () => {
  GAME_STATE.lastQuestion      = questionData;     
  GAME_STATE.lastAnswerCorrect = !!option.isCorrect; 
  
   const isDnpsMyth = (GAME_STATE.mythIndex === 3);

  if ( isDnpsMyth && option.isCorrect && !GAME_STATE.dnps.active ) {
    activateDnps(100);
  }

  if (option.isCorrect) {
   
   if (!isDnpsMyth) {
      GAME_STATE.insuranceCapital += questionData.calcData.total;
      GAME_STATE.lastBonus         = questionData.calcData.bonus;
    }
    renderResultWinScreen(questionData);
  } else {
    GAME_STATE.currentCapital += questionData.calcData.nominal;
    GAME_STATE.realCapital    += questionData.calcData.nominal;
    renderResultLossScreen(questionData);
  }
});

    answersContainer.appendChild(btn);
  });

  screenPickCard.style.display = 'none';
  screenQuestion.style.display = 'flex';
   updateProgressBar(GAME_STATE.mythIndex);
   
}


// Функция отрисовки SVG-кольца диаграммы капитала
function generateRingSVG(segs, total) {
  var sum = segs.reduce(function(a, s) { return a + s[0]; }, 0), off = 0, out = '';
  segs.forEach(function(s) {
    var len = (s[0] / sum) * 100;
    out += '<circle cx="72" cy="72" r="63" fill="none" stroke="' + s[1] + '" stroke-width="18" pathLength="100" stroke-dasharray="' + len + ' ' + (100 - len) + '" stroke-dashoffset="' + (-off) + '"/>';
    off += len;
  });
  return '<svg viewBox="0 0 144 144" width="144" height="144" aria-hidden="true">' + out + '</svg>' +
         '<div class="mid "><b class="t-amount">' + (total ?? sum).toLocaleString() + '</b><span class="t-body muted">BYN</span></div>';
}


function updateSummaryHeader(screenId) {
  const futureAge = GAME_STATE.age + currentStepYears();
  document.querySelectorAll('#' + screenId + ' .stage-row > div:first-child b').forEach(function (el) {
    el.textContent = pluralYears(futureAge);
  });
  document.querySelectorAll('#' + screenId + ' .stage-row > div:last-child b').forEach(function (el) {
    el.textContent = pluralYears(Math.max(GAME_STATE.pensionAge - futureAge, 0));
  });
}


// Синхронизация блока ДНПС на экране общего результата.
// Активен, если пользователь подключил ДНПС на 4-м мифе — до конца игры.
function syncSummaryDnps() {
  const btn = document.getElementById('summary-dnps');
  if (!btn) return;

  const active = !!GAME_STATE.dnps.active;
  btn.classList.toggle('on', active);

  const amountEl = document.getElementById('summary-dnps-amount');
  const subEl    = document.getElementById('summary-dnps-sub');

  if (!active) {
    if (amountEl) {
      amountEl.hidden = true;
      amountEl.classList.remove('is-visible');
      amountEl.innerHTML = `0 <small>BYN</small>`;
    }
    if (subEl) subEl.textContent = 'Дополнение к пенсии';
    return;
  }

  const d = getDnpsResult();
  const total = Math.round(d.capital);

 if (amountEl) {
    amountEl.hidden = false;
    amountEl.innerHTML = `${total.toLocaleString()} <small>BYN</small>`;
  }
  if (subEl) {
    subEl.textContent = 'Дополнение к пенсии';   // ← оставляем прежнюю надпись
  }
}

// ----------------------------------------------------
//  ОТОБРАЖЕНИЕ РЕЗУЛЬТАТА: ОСТАВИЛ НАЛИЧНЫМИ 
// ----------------------------------------------------
function renderResultLossScreen(questionData) {
   const c = questionData.calcData;

  
  document.getElementById('loss-nominal').innerText = `${c.nominal.toLocaleString()} BYN`;
  document.getElementById('loss-real').innerText    = `≈ ${c.real.toLocaleString()} BYN`;
  document.getElementById('loss-diff').innerText    = `−${c.loss.toLocaleString()} BYN`;

  document.getElementById('alt-formula-text').innerText   = `Взносы · ${c.monthly} BYN/мес × ${c.months} мес.`;
  document.getElementById('alt-formula-base').innerText   = `${c.nominal.toLocaleString()} BYN`;
  document.getElementById('alt-formula-cap').innerText    = `+${(c.cap + c.bonus).toLocaleString()} BYN`;
  document.getElementById('alt-formula-total').innerText  = `${c.total.toLocaleString()} BYN`;

  const futureAge = GAME_STATE.age + c.years;


  document.querySelectorAll('.result-age').forEach(function (el) {
    el.textContent = pluralYears(futureAge);
  });
  document.querySelectorAll('.result-left').forEach(function (el) {
    el.textContent = pluralYears(Math.max(GAME_STATE.pensionAge - futureAge, 0));
  });

  const myth = currentMyth();
  document.querySelectorAll('.result-myth-label').forEach(function (el) {
    const label = myth.title.replace(/^МИФ\s*\d+\s*·\s*/i, '');
    el.textContent = 'Миф ' + (GAME_STATE.mythIndex + 1) + ' · «' + label + '»';
  });

  document.querySelectorAll('.result-years-text').forEach(function (el) {
    el.textContent = 'Прошло ' + pluralYears(c.years);
  });
  document.querySelectorAll('.result-caption-years').forEach(function (el) {
    el.textContent = 'Накопленная сумма за ' + pluralYears(c.years);
  });
  document.querySelectorAll('.result-total-years').forEach(function (el) {
    el.textContent = 'Итого за ' + pluralYears(c.years);
  });
  

  screenQuestion.style.display = 'none';
  screenResultLoss.style.display = 'flex';
  
}

// ----------------------------------------------------
//  ОТОБРАЖЕНИЕ РЕЗУЛЬТАТА: ВЫБРАЛ СТРАХОВАНИЕ 
// ----------------------------------------------------
function renderResultWinScreen(questionData) {
  const c = questionData.calcData;

  const isDnpsMyth = (GAME_STATE.mythIndex === 3);

  if (isDnpsMyth) {
    const d = getDnpsResult();
    const total = Math.round(d.capital);

    document.getElementById('win-total-sum').innerHTML =
      `${total.toLocaleString()} <small class="t-body">BYN</small>`;
    document.getElementById('win-formula-text').innerHTML =
      `ДНПС · ${d.monthlyPersonal} BYN/мес (ты) + ${d.monthlyState} BYN/мес (государство)`;
    document.getElementById('win-base-sum').innerText =
      `${(d.personalContributions + d.stateContributions).toLocaleString()} BYN`;
    document.getElementById('win-cap-bonus').innerText =
      `+${Math.round(d.investmentIncome).toLocaleString()} BYN`;
    document.getElementById('win-tax-deduction').innerText =
      `+${Math.round(d.taxDeduction).toLocaleString()} BYN`;
  }
  else{

    document.getElementById('win-total-sum').innerHTML = `${c.total.toLocaleString()} <small class="t-body">BYN</small>`;
  document.getElementById('win-formula-text').innerHTML = `Страховой взнос<br>${c.monthly} BYN/мес × ${c.months} месяцев`;
  document.getElementById('win-base-sum').innerText = `${c.nominal.toLocaleString()} BYN`;
  document.getElementById('win-cap-bonus').innerText = `+${(c.cap + c.bonus).toLocaleString()} BYN`;
  document.getElementById('win-tax-deduction').innerText = `+${c.taxDeduction.toLocaleString()} BYN`;

   GAME_STATE.lastBonus = c.bonus;

  }
  
  
const futureAge = GAME_STATE.age + c.years;

  document.querySelectorAll('.result-age').forEach(function (el) {
    el.textContent = pluralYears(futureAge);
  });
  document.querySelectorAll('.result-left').forEach(function (el) {
    el.textContent = pluralYears(Math.max(GAME_STATE.pensionAge - futureAge, 0));
  });

  const myth = currentMyth();
  document.querySelectorAll('.result-myth-label').forEach(function (el) {
    const label = myth.title.replace(/^МИФ\s*\d+\s*·\s*/i, '');
    el.textContent = 'Миф ' + (GAME_STATE.mythIndex + 1) + ' · «' + label + '»';
  });

  document.querySelectorAll('.result-years-text').forEach(function (el) {
    el.textContent = 'Прошло ' + pluralYears(c.years);
  });
  document.querySelectorAll('.result-caption-years').forEach(function (el) {
    el.textContent = 'Накопленная сумма за ' + pluralYears(c.years);
  });
  document.querySelectorAll('.result-total-years').forEach(function (el) {
    el.textContent = 'Итого за ' + pluralYears(c.years);
  });

  screenQuestion.style.display = 'none';
  screenResultWin.style.display = 'flex';
  
}

// ----------------------------------------------------
// ПЕРЕХОД К ОБЩИМ РЕЗУЛЬТАТАМ ПО КНОПКЕ "ПРОДОЛЖИТЬ ИГРУ"
// ----------------------------------------------------
document.querySelectorAll('.btn-next-game').forEach(function (btn) {
  btn.addEventListener('click', function () {

    if ( GAME_STATE.dnps.active &&  GAME_STATE.mythIndex !== 3 ) {
      accrueDnps(currentStepYears());
    }

    const step = currentStepYears();
    if (step > 0) {
      GAME_STATE.realCapital = GAME_STATE.realCapital /
        Math.pow(1 + FIN_MODEL.inflation, step);
    }
   
     screenResultLoss.style.display = 'none';
    screenResultWin.style.display  = 'none';

    screenSummary.style.display = 'flex';
     updateProgressBar(GAME_STATE.mythIndex);

    renderSummaryScreen(GAME_STATE.lastQuestion, GAME_STATE.lastAnswerCorrect);

        
  });
});

// ==================
// ОБЩИЙ ИТОГ МИФА 
// ==================
function renderSummaryScreen(questionData, isCorrect) {
  const c = questionData.calcData;

  const futureAge = GAME_STATE.age + c.years;

  document.querySelectorAll('#screen-summary .stage-row > div:first-child b').forEach(function (el) {
    el.textContent = pluralYears(futureAge);
  });
  document.querySelectorAll('#screen-summary .stage-row > div:last-child b').forEach(function (el) {
    el.textContent = pluralYears(Math.max(GAME_STATE.pensionAge - futureAge, 0));
  });

  const cash = GAME_STATE.currentCapital   || 0;
  const ins  = GAME_STATE.insuranceCapital || 0;

  const ringEl = document.getElementById('ring-win-container');
  if (ringEl) {
    ringEl.innerHTML = generateRingSVG([
      [cash, '#056638'],
      [ins,  '#005aa7']
    ], cash + ins);
  }

  const cashEl = document.getElementById('summary-win-cash');
  if (cashEl) cashEl.textContent = cash.toLocaleString();

  const realEl = document.getElementById('summary-loss-diff');
  if (realEl) realEl.textContent = '≈' + (GAME_STATE.realCapital || 0).toLocaleString();

  const insEl = document.getElementById('summary-win-ins');
  if (insEl) insEl.textContent = ins.toLocaleString();

  
  // --- Щит ---
  const shield = document.getElementById('summary-shield');
  if (shield) {
    const useEl = shield.querySelector('.mk use');
    if (isCorrect) {
      shield.classList.add('on');
      if (useEl) useEl.setAttribute('href', '#sh');
    } else {
      shield.classList.remove('on');
      if (useEl) useEl.setAttribute('href', '#sh-muted');
    }
  }
  updateProgressBar(GAME_STATE.mythIndex, 1);

   syncSummaryDnps();
}

// ================
// ФИНАЛЬНЫЙ ЭКРАН
// =================
function showFinalScreen() {
  
  [screenWelcome, screenChooseHero, screenStartCapital, screenPickCard,
 screenQuestion, screenResultWin, screenResultLoss, screenSummary].forEach(function (s) {
    if (s) s.style.display = 'none';
  });

  if (screenFinal) {
    screenFinal.style.display = 'flex';
  }

  window.scrollTo(0, 0);
}

document.querySelectorAll('.btn-next-myth').forEach(function (btn) {
  btn.addEventListener('click', function (e) {
    e.preventDefault();

   screenSummary.style.display = 'none';

    advanceMyth();

   

    if (isPensionReached()) {
        showFinalScreen();
      return;
    }

    updateMythHeader();
    screenPickCard.style.display = 'flex';
    resetPickCardScreen();
    syncAgeLabels();
     updateProgressBar(GAME_STATE.mythIndex);
    
  });
});


// ===========
// ОНБОРДИНГ
// ==========
const onboarding       = document.getElementById('onboarding');
const onboardingSlides = document.querySelectorAll('.onboarding__slide');

let onboardingStep    = 0;
let onboardingTimerId = null;

function renderOnboardingStep() {
  onboardingSlides.forEach(function (slide, i) {
    slide.classList.toggle('is-active', i === onboardingStep);
  });
}

function openOnboarding(startStep) {
  if (!onboarding) return;
  onboardingStep = startStep || 0;
  renderOnboardingStep();
  onboarding.classList.add('is-visible');
  onboarding.setAttribute('aria-hidden', 'false');
}

function closeOnboarding() {
  if (!onboarding) return;
  onboarding.classList.remove('is-visible');
  onboarding.setAttribute('aria-hidden', 'true');
  onboardingStep = 0;
}

function nextOnboardingStep() {
  if (onboardingStep < onboardingSlides.length - 1) {
    onboardingStep++;
    renderOnboardingStep();
  }
}

function prevOnboardingStep() {
  if (onboardingStep > 0) {
    onboardingStep--;
    renderOnboardingStep();
  } else {
    closeOnboarding();
  }
}

document.querySelectorAll('.onboarding__next').forEach(function (btn) {
  btn.addEventListener('click', function (e) {
    e.preventDefault();
    nextOnboardingStep();
  });
});

onboarding.querySelectorAll('.back').forEach(function (btn) {
  btn.addEventListener('click', function (e) {
    e.preventDefault();
    prevOnboardingStep();
  });
});

document.querySelectorAll('.onboarding__finish').forEach(function (btn) {
  btn.addEventListener('click', function () {
    closeOnboarding();
  });
});


function scheduleOnboarding() {
  if (onboardingTimerId) clearTimeout(onboardingTimerId);
  onboardingTimerId = setTimeout(function () {
    openOnboarding(0);
  }, 2000);
}

function cancelOnboardingSchedule() {
  if (onboardingTimerId) {
    clearTimeout(onboardingTimerId);
    onboardingTimerId = null;
  }
}

// =====================================================
// МОДАЛКА «СТРАХОВОЙ ЩИТ»
// =====================================================
const shieldSheet   = document.getElementById('shield-sheet');
const shieldButtons = document.querySelectorAll(
  '#summary-shield, #details-shield, #screen-start-capital .shield, #screen-result-win .shield, #screen-result-loss .shield'
);

function openShieldSheet() {
  if (!shieldSheet) return;
  shieldSheet.classList.add('is-visible');
  shieldSheet.setAttribute('aria-hidden', 'false');
}

function closeShieldSheet() {
  if (!shieldSheet) return;
  shieldSheet.classList.remove('is-visible');
  shieldSheet.setAttribute('aria-hidden', 'true');
}

shieldButtons.forEach(function (btn) {
  btn.addEventListener('click', function (e) {
    e.preventDefault();
    openShieldSheet();
  });
});

if (shieldSheet) {
  // Клик по фону (пустому пространству) — закрыть
  shieldSheet.addEventListener('click', function (e) {
    if (e.target === shieldSheet || e.target.classList.contains('sheet__backdrop')) {
      closeShieldSheet();
    }
  });

  // Esc — закрыть
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && shieldSheet.classList.contains('is-visible')) {
      closeShieldSheet();
    }
  });
}

// =====================================================
// МОДАЛКА «ДНПС»
// =====================================================
const dnpsSheet = document.getElementById('dnps-sheet');
const dnpsButtons = document.querySelectorAll(
  '#summary-dnps, #screen-start-capital .row'
);

function openDnpsSheet() {
  if (!dnpsSheet) return;
  dnpsSheet.classList.add('is-visible');
  dnpsSheet.setAttribute('aria-hidden', 'false');
}

function closeDnpsSheet() {
  if (!dnpsSheet) return;
  dnpsSheet.classList.remove('is-visible');
  dnpsSheet.setAttribute('aria-hidden', 'true');
}

dnpsButtons.forEach(function (btn) {
  btn.addEventListener('click', function (e) {
    e.preventDefault();
    openDnpsSheet();
  });
});

if (dnpsSheet) {
  dnpsSheet.addEventListener('click', function (e) {
    if (e.target === dnpsSheet || e.target.classList.contains('sheet__backdrop')) {
      closeDnpsSheet();
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && dnpsSheet.classList.contains('is-visible')) {
      closeDnpsSheet();
    }
  });
}

// =====================================================
// ЭКРАН ПОДРОБНОСТЕЙ
// =====================================================
const screenDetails = document.getElementById('screen-details');

function openDetailsScreen(returnScreen) {
  // Запоминаем, откуда пришли
  detailsReturnScreen = returnScreen || screenSummary;

  // Скрываем все экраны
  [screenWelcome, screenChooseGender, screenChooseHero, screenStartCapital,
   screenPickCard, screenQuestion, screenResultWin, screenResultLoss,
   screenSummary, screenFinal].forEach(function (s) {
    if (s) s.style.display = 'none';
  });

  renderDetailsScreen();
  screenDetails.style.display = 'flex';
  window.scrollTo(0, 0);
}

function closeDetailsScreen() {
  screenDetails.style.display = 'none';
  if (detailsReturnScreen) {
    detailsReturnScreen.style.display = 'flex';
    detailsReturnScreen = null;
  }
}

document.querySelectorAll('.open-details').forEach(function (btn) {
  btn.addEventListener('click', function (e) {
    e.preventDefault();
    // Определяем, на каком экране находится кнопка
    const parentScreen = btn.closest('.screen');
    openDetailsScreen(parentScreen);
  });
});

const detailsClose = document.getElementById('details-close');
if (detailsClose) detailsClose.addEventListener('click', closeDetailsScreen);

function renderDetailsScreen() {
  // --- 1. Наличные / Страховой вклад / ДНПС ---
  const cash = Math.round(GAME_STATE.currentCapital || 0);
  const ins  = Math.round(GAME_STATE.insuranceCapital || 0);
  const dnps = GAME_STATE.dnps.active ? getDnpsResult() : null;
  const dnpsCapital = dnps ? Math.round(dnps.capital) : 0;

  document.getElementById('details-cash').textContent = cash.toLocaleString() + ' BYN';
  document.getElementById('details-ins').textContent  = ins.toLocaleString()  + ' BYN';
  document.getElementById('details-dnps').textContent = dnpsCapital.toLocaleString() + ' BYN';

  // Плашка «ДНПС подключено»
  const badge = document.getElementById('details-dnps-badge');
  if (badge) badge.hidden = !GAME_STATE.dnps.active;

  // Взнос ДНПС
  const dnpsMonthly = document.getElementById('details-dnps-monthly');
  if (dnpsMonthly) {
    dnpsMonthly.textContent = dnps
      ? `Взнос ${dnps.monthlyTotal} BYN/мес`
      : 'Взнос 0 BYN/мес';
  }

  // --- 2. Кольцо капитала ---
  const total = cash + ins + dnpsCapital;
  const ringEl = document.getElementById('details-ring');
  if (ringEl) {
    ringEl.innerHTML = generateRingSVG([
      [cash,       '#1b6b3a'],   // наличные — зелёный
      [ins,        '#005aa7'],   // страховой — синий
      [dnpsCapital,'#e8c44f']    // ДНПС — жёлтый
    ], total);
  }

  // Центр кольца
  // const centerEl = document.getElementById('details-ring-center');
  // if (centerEl) {
  //   centerEl.innerHTML =
  //     `<p class="t-amount">${total.toLocaleString()}</p><span class="t-body muted">BYN</span>`;
  // }

  // --- 3. Будущая пенсия ---
  const BASE_PENSION = 1250;                    // базовая — константа
  const dnpsMonthlyPayout = dnpsCapital / 10 / 12;   // 10 лет × 12 мес
  const pensionTotal = Math.round(BASE_PENSION + dnpsMonthlyPayout);

  document.getElementById('details-pension-total').innerHTML =
    `${pensionTotal.toLocaleString()} <small class="t-body">BYN/мес</small>`;
  document.getElementById('details-pension-dnps').textContent =
    Math.round(dnpsMonthlyPayout).toLocaleString();

  // --- 4. Страховой щит ---
  // Считаем щит активным, если последний ответ был верным (как на summary)
  const shieldActive = !!GAME_STATE.lastAnswerCorrect;

  const shieldEl = document.getElementById('details-shield');
  if (shieldEl) {
    shieldEl.classList.toggle('on', shieldActive);

    const useEl = shieldEl.querySelector('.mk use');
    if (useEl) useEl.setAttribute('href', shieldActive ? '#sh' : '#sh-muted');

    const subEl = shieldEl.querySelector('.tx .t-caption');
    if (subEl) subEl.textContent = shieldActive ? 'Защита от рисков' : 'Не активен';
  }

  const feeEl = document.getElementById('details-shield-fee');
const feeValueEl = document.getElementById('details-shield-fee-value');

if (feeEl) feeEl.hidden = !shieldActive;

if (feeValueEl) {
  const monthly = GAME_STATE.lastQuestion && GAME_STATE.lastQuestion.calcData
    ? GAME_STATE.lastQuestion.calcData.monthly
    : 0;
  feeValueEl.textContent = monthly + ' BYN';
}
}

