import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const FEATURES = [
  { title: 'Каталог Мессье', text: '110 галактик, туманностей и скоплений с поиском, пятью фильтрами, сортировкой и пагинацией.' },
  { title: 'Ваше оборудование', text: 'Телескопы и бинокли с расчётом проницающей силы, светосилы и максимального увеличения.' },
  { title: 'Ночи наблюдений', text: 'План с учётом Луны, засветки и атмосферы, прогноз видимости и симуляция результатов.' },
  { title: 'Дашборд', text: 'Прогресс марафона Мессье, успешность по инструментам и активность по месяцам.' },
  { title: 'Работает офлайн', text: 'Приложение устанавливается на телефон и открывает сохранённые данные без сети.' },
  { title: 'Ночной режим', text: 'Красный фильтр сохраняет темновую адаптацию глаз прямо у телескопа.' },
];

export default function AboutPage() {
  useDocumentTitle('О проекте');
  return (
    <div className="container page about">
      <header className="page-header">
        <p className="eyebrow">О проекте</p>
        <h1>Зачем нужен <span className="gradient-text">Звездочёт</span></h1>
        <p className="lead">
          В 1774 году Шарль Мессье составил список туманных пятен, чтобы не путать их с кометами.
          Сегодня этот список — любимый маршрут астрономов-любителей. Звездочёт превращает его в
          понятный план: что смотреть, чем и когда.
        </p>
      </header>

      <div className="grid grid--features">
        {FEATURES.map((f) => (
          <article key={f.title} className="feature">
            <h3>{f.title}</h3>
            <p>{f.text}</p>
          </article>
        ))}
      </div>

      <section className="panel about__formula">
        <h2>Как считается прогноз</h2>
        <p>
          Проницающая сила инструмента: <code>m = 2,7 + 5·lg(D)</code>, где D — апертура в миллиметрах.
          Её уменьшают засветка (шкала Бортля), фаза Луны и низкая высота объекта над горизонтом.
          Для галактик и туманностей добавляется поправка на низкую поверхностную яркость.
          Итоговый запас по блеску превращается в вероятность обнаружения.
        </p>
      </section>

      <section className="panel">
        <h2>Технологии</h2>
        <div className="tech">
          {['React 18', 'React Router 6', 'Context API', 'Firebase Auth', 'Cloud Firestore', 'Vite PWA', 'Workbox'].map((t) => (
            <span key={t} className="chip">{t}</span>
          ))}
        </div>
      </section>

      <div className="about__cta">
        <Link to="/catalog" className="btn btn--primary btn--lg">Перейти в каталог</Link>
      </div>
    </div>
  );
}
