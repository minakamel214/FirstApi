import type { ReactNode } from 'react';
import { Wordmark } from './Wordmark';

const PRINCIPLES = [
  'مهامك لك وحدك، لا يراها أحد غيرك',
  'ترتيب واضح بالحالة والأولوية، بلا ضجيج',
  'ما تكتبه يبقى محفوظًا حيث تركته',
];

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="auth-shell">
      <aside className="auth-rail" aria-label="عن سِجِلّ">
        <Wordmark />
        <p className="auth-rail__statement">
          مكان هادئ لترتيب ما يجب أن يُنجَز، يومًا بعد يوم.
        </p>
        <div className="auth-rail__footer">
          <ol className="auth-principles">
            {PRINCIPLES.map((text, i) => (
              <li key={text}>
                <span className="auth-principles__num">{String(i + 1).padStart(2, '0')}</span>
                <span>{text}</span>
              </li>
            ))}
          </ol>
        </div>
      </aside>
      <main className="auth-panel" id="main-content">
        <div className="auth-panel__inner">{children}</div>
      </main>
    </div>
  );
}
