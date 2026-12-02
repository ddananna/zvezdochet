import { Link } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useAuth } from '../context/AuthContext';
import { getObjects, getCatalogMeta } from '../services/catalogApi';
import { SEASONS } from '../services/models';
import { currentSeason } from '../utils/format';
import { ObjectArt } from '../components/sky/ObjectArt';
import { ObjectCard } from '../components/catalog/ObjectCard';
import { CardSkeleton, ErrorState } from '../components/ui/Feedback';

const HERO_OBJECT = { messier: 31, type: 'galaxy', subtype: 'S', title: 'M31' };

const STEPS = [
  { icon: '⌕', title: 'Выберите цели', text: 'Ищите по 110 объектам Мессье, фильтруйте по сезону, типу и яркости.' },
  { icon: '⌖', title: 'Добавьте инструмент', text: 'Телескоп или бинокль — апертура определит, что вы сможете увидеть.' },
  { icon: '☾', title: 'Проведите ночь', text: 'Учтите Луну, засветку и атмосферу — и получите результаты наблюдений.' },
];

export default function HomePage() {
  useDocumentTitle('Главная');
  const { isAuthenticated } = useAuth();
  const season = currentSeason();

  const featured = useFetch(
    (signal) => getObjects({ season, sort: 'magnitude', size: 12 }, { signal }),
    `home:${season}`,
  );
  const meta = useFetch((signal) => getCatalogMeta({ signal }), 'meta');

  return (
    <div className="home">
      <section className="hero container">
        <div className="hero__text">
          <p className="eyebrow">Планировщик астрономических наблюдений</p>
          <h1>Небо — это <span className="gradient-text">каталог</span>,<br />который можно пройти</h1>
          <p className="hero__lead">
            Звездочёт помогает собрать все 110 объектов Мессье: подбирает цели по сезону,
            рассчитывает шансы увидеть их в ваш телескоп и ведёт дневник наблюдений.
          </p>
          <div className="hero__actions">
            <Link to="/catalog" className="btn btn--primary btn--lg">Открыть каталог</Link>
            <Link to={isAuthenticated ? '/sessions' : '/signup'} className="btn btn--ghost btn--lg">
              {isAuthenticated ? 'Спланировать ночь' : 'Создать аккаунт'}
            </Link>
          </div>
          <dl className="hero__stats">
            <div><dt>объектов</dt><dd>{meta.data?.total ?? 110}</dd></div>
            <div><dt>созвездий</dt><dd>{meta.data ? Object.keys(meta.data.byConstellation).length : 35}</dd></div>
            <div><dt>видно глазом</dt><dd>{meta.data?.nakedEye ?? '—'}</dd></div>
          </dl>
        </div>
        <div className="hero__visual" aria-hidden="true">
          <div className="hero__orbit hero__orbit--1" />
          <div className="hero__orbit hero__orbit--2" />
          <ObjectArt object={HERO_OBJECT} className="hero__art" />
          <div className="hero__label"><b>M31</b> Галактика Андромеды · 2,5 млн св. лет</div>
        </div>
      </section>

      <section className="container section">
        <div className="steps">
          {STEPS.map((s, i) => (
            <div key={s.title} className="step">
              <span className="step__num">0{i + 1}</span>
              <span className="step__icon">{s.icon}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container section">
        <div className="section__head">
          <div>
            <p className="eyebrow">Сейчас на небе · {SEASONS[season].toLowerCase()}</p>
            <h2>Ярчайшие объекты сезона</h2>
          </div>
          <Link to={`/catalog?season=${season}&sort=magnitude`} className="link-arrow">Все объекты сезона →</Link>
        </div>
        {featured.error ? <ErrorState error={featured.error} onRetry={featured.reload} compact />
          : (
            <div className="grid grid--cards">
              {featured.data ? featured.data.items.slice(0, 4).map((o) => <ObjectCard key={o.id} object={o} />)
                : <CardSkeleton count={4} />}
            </div>
          )}
      </section>

      <section className="container section">
        <div className="cta-band">
          <div>
            <h2>Марафон Мессье</h2>
            <p>Отмечайте каждый найденный объект и следите за прогрессом на личном дашборде.</p>
          </div>
          <Link to={isAuthenticated ? '/dashboard' : '/signup'} className="btn btn--primary btn--lg">
            {isAuthenticated ? 'Мой прогресс' : 'Начать марафон'}
          </Link>
        </div>
      </section>
    </div>
  );
}
