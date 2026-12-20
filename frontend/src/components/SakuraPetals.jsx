import useStore from '../store/useStore';

const PETALS = [
  { left: '6%', size: 11, duration: 13, delay: 0 },
  { left: '18%', size: 8, duration: 16, delay: 3 },
  { left: '31%', size: 13, duration: 14, delay: 6 },
  { left: '47%', size: 9, duration: 18, delay: 1 },
  { left: '62%', size: 12, duration: 15, delay: 4 },
  { left: '76%', size: 8, duration: 17, delay: 7 },
  { left: '89%', size: 11, duration: 12, delay: 2 },
  { left: '94%', size: 9, duration: 15, delay: 5 },
];

export default function SakuraPetals() {
  const { sakuraWind } = useStore();
  if (!sakuraWind) return null;

  return (
    <div aria-hidden="true">
      {PETALS.map((p, i) => (
        <span
          key={i}
          className="sakura-petal"
          style={{
            left: p.left,
            width: p.size + 'px',
            height: p.size + 'px',
            animationDuration: p.duration + 's',
            animationDelay: p.delay + 's',
          }}
        />
      ))}
    </div>
  );
}
