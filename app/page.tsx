'use client';
import { useEffect, useState } from 'react';

const LEAVE_TYPES = [
  { id: 'annual', label: '연차', color: '#6366f1', bg: '#eef2ff' },
  { id: 'morning', label: '오전반차', color: '#f59e0b', bg: '#fffbeb' },
  { id: 'afternoon', label: '오후반차', color: '#10b981', bg: '#ecfdf5' },
  { id: 'other', label: '기타', color: '#8b5cf6', bg: '#f5f3ff' },
];

const COLORS = [
  '#6366f1','#f59e0b','#10b981','#ef4444','#3b82f6',
  '#ec4899','#14b8a6','#f97316','#8b5cf6','#84cc16',
];

type Schedule = {
  id: string;
  memberName: string;
  date: string;
  type: string;
  note: string;
  color: string;
};

type Member = { id: string; name: string; department: string; email: string };

export default function Home() {
  const [members, setMembers] = useState<Member[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [today] = useState(new Date());
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [showModal, setShowModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [form, setForm] = useState({ memberName: '', type: 'annual', note: '' });
  const [activeTab, setActiveTab] = useState<'calendar' | 'performance'>('calendar');
  const [performance, setPerformance] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/members').then(r => r.json()).then((data) => {
      setMembers(data);
    }).catch(() => setMembers([]));
    fetch('/api/performance').then(r => r.json()).then(setPerformance).catch(() => setPerformance([]));

    const saved = localStorage.getItem('team-schedules');
    if (saved) setSchedules(JSON.parse(saved));
  }, []);

  const saveSchedules = (updated: Schedule[]) => {
    setSchedules(updated);
    localStorage.setItem('team-schedules', JSON.stringify(updated));
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    return { firstDay, daysInMonth, year, month };
  };

  const { firstDay, daysInMonth, year, month } = getDaysInMonth(currentMonth);

  const formatDate = (y: number, m: number, d: number) =>
    `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

  const getSchedulesForDate = (dateStr: string) =>
    schedules.filter(s => s.date === dateStr);

  const getMemberColor = (name: string) => {
    const idx = members.findIndex(m => m.name === name);
    return COLORS[idx % COLORS.length] ?? '#6366f1';
  };

  const handleDayClick = (dateStr: string) => {
    setSelectedDate(dateStr);
    setForm({ memberName: members[0]?.name ?? '', type: 'annual', note: '' });
    setShowModal(true);
  };

  const handleAddSchedule = () => {
    if (!form.memberName) return;
    const newSchedule: Schedule = {
      id: Date.now().toString(),
      memberName: form.memberName,
      date: selectedDate,
      type: form.type,
      note: form.note,
      color: getMemberColor(form.memberName),
    };
    saveSchedules([...schedules, newSchedule]);
    setShowModal(false);
  };

  const handleDeleteSchedule = (id: string) => {
    saveSchedules(schedules.filter(s => s.id !== id));
  };

  const getTypeInfo = (typeId: string) =>
    LEAVE_TYPES.find(t => t.id === typeId) ?? LEAVE_TYPES[0];

  const monthNames = ['1월','2월','3월','4월','5월','6월','7월','8월','9월','10월','11월','12월'];
  const dayNames = ['일','월','화','수','목','금','토'];

  const todayStr = formatDate(today.getFullYear(), today.getMonth(), today.getDate());

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', fontFamily: "'Pretendard', 'Apple SD Gothic Neo', sans-serif" }}>
      {/* 헤더 */}
      <header style={{ background: '#fff', borderBottom: '1px solid #e2e8f0', padding: '0 2rem' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 32, height: 32, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 14 }}>T</div>
            <span style={{ fontWeight: 700, fontSize: 18, color: '#1e293b' }}>경남팀 대시보드</span>
          </div>
          <div style={{ display: 'flex', gap: 4 }}>
            {(['calendar', 'performance'] as const).map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab)} style={{
                padding: '6px 16px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 500,
                background: activeTab === tab ? '#6366f1' : 'transparent',
                color: activeTab === tab ? '#fff' : '#64748b',
              }}>
                {tab === 'calendar' ? '📅 일정' : '📊 실적'}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 1200, margin: '0 auto', padding: '2rem' }}>
        {activeTab === 'calendar' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: '1.5rem' }}>
            {/* 캘린더 */}
            <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
              {/* 캘린더 헤더 */}
              <div style={{ padding: '1.25rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9' }}>
                <button onClick={() => setCurrentMonth(new Date(year, month - 1))}
                  style={{ width: 32, height: 32, borderRadius: 8, border: '1px solid #e2e8f0', background: '#fff', cursor: 'pointer', fontSize: 16, color: '#64748b' }}>‹</button>
                <span style={{ fontWeight: 700, fontSize: 18, color: '#1e293b' }}>{year}년 {monthNames[month]}</span>
                <button onClick={() => setCurrentMonth(new Date(year, month + 1))}
                  style={{ width: 32, height: 32, borderRadius: 8, border: '1px solid #e2e8f0', background: '#fff', cursor: 'pointer', fontSize: 16, color: '#64748b' }}>›</button>
              </div>

              {/* 요일 헤더 */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', borderBottom: '1px solid #f1f5f9' }}>
                {dayNames.map((d, i) => (
                  <div key={d} style={{ padding: '10px 0', textAlign: 'center', fontSize: 12, fontWeight: 600,
                    color: i === 0 ? '#ef4444' : i === 6 ? '#6366f1' : '#94a3b8' }}>{d}</div>
                ))}
              </div>

              {/* 날짜 그리드 */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)' }}>
                {Array.from({ length: firstDay }).map((_, i) => (
                  <div key={`empty-${i}`} style={{ minHeight: 90, borderRight: '1px solid #f8fafc', borderBottom: '1px solid #f8fafc', background: '#fafafa' }} />
                ))}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const day = i + 1;
                  const dateStr = formatDate(year, month, day);
                  const daySchedules = getSchedulesForDate(dateStr);
                  const isToday = dateStr === todayStr;
                  const dayOfWeek = (firstDay + i) % 7;
                  return (
                    <div key={day} onClick={() => handleDayClick(dateStr)} style={{
                      minHeight: 90, padding: '6px', borderRight: '1px solid #f1f5f9', borderBottom: '1px solid #f1f5f9',
                      cursor: 'pointer', background: isToday ? '#faf5ff' : '#fff',
                      transition: 'background 0.15s',
                    }}
                      onMouseEnter={e => { if (!isToday) (e.currentTarget as HTMLDivElement).style.background = '#f8fafc'; }}
                      onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.background = isToday ? '#faf5ff' : '#fff'; }}
                    >
                      <div style={{
                        width: 26, height: 26, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 13, fontWeight: isToday ? 700 : 400, marginBottom: 4,
                        background: isToday ? '#6366f1' : 'transparent',
                        color: isToday ? '#fff' : dayOfWeek === 0 ? '#ef4444' : dayOfWeek === 6 ? '#6366f1' : '#374151',
                      }}>{day}</div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        {daySchedules.slice(0, 3).map(s => {
                          const typeInfo = getTypeInfo(s.type);
                          return (
                            <div key={s.id} style={{
                              fontSize: 11, padding: '1px 5px', borderRadius: 4, fontWeight: 500,
                              background: typeInfo.bg, color: typeInfo.color,
                              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                            }}>
                              {s.memberName} · {typeInfo.label}
                            </div>
                          );
                        })}
                        {daySchedules.length > 3 && (
                          <div style={{ fontSize: 10, color: '#94a3b8', paddingLeft: 5 }}>+{daySchedules.length - 3}개</div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 사이드바 */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {/* 범례 */}
              <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e2e8f0', padding: '1.25rem' }}>
                <div style={{ fontWeight: 700, fontSize: 14, color: '#1e293b', marginBottom: 12 }}>일정 유형</div>
                {LEAVE_TYPES.map(t => (
                  <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <div style={{ width: 10, height: 10, borderRadius: 3, background: t.color, flexShrink: 0 }} />
                    <span style={{ fontSize: 13, color: '#475569' }}>{t.label}</span>
                  </div>
                ))}
              </div>

              {/* 팀원 목록 */}
              <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e2e8f0', padding: '1.25rem' }}>
                <div style={{ fontWeight: 700, fontSize: 14, color: '#1e293b', marginBottom: 12 }}>👥 팀원</div>
                {members.length === 0 ? (
                  <p style={{ fontSize: 13, color: '#94a3b8' }}>노션에서 팀원을 추가해주세요</p>
                ) : members.map((m, i) => (
                  <div key={m.id} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                    <div style={{ width: 32, height: 32, borderRadius: '50%', background: COLORS[i % COLORS.length], display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 13, flexShrink: 0 }}>
                      {m.name.charAt(0)}
                    </div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: '#1e293b' }}>{m.name}</div>
                      <div style={{ fontSize: 11, color: '#94a3b8' }}>{m.department}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* 이번 달 일정 요약 */}
              <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e2e8f0', padding: '1.25rem' }}>
                <div style={{ fontWeight: 700, fontSize: 14, color: '#1e293b', marginBottom: 12 }}>이번 달 일정</div>
                {schedules.filter(s => s.date.startsWith(`${year}-${String(month + 1).padStart(2, '0')}`)).length === 0 ? (
                  <p style={{ fontSize: 13, color: '#94a3b8' }}>등록된 일정이 없어요</p>
                ) : schedules
                    .filter(s => s.date.startsWith(`${year}-${String(month + 1).padStart(2, '0')}`))
                    .sort((a, b) => a.date.localeCompare(b.date))
                    .map(s => {
                      const typeInfo = getTypeInfo(s.type);
                      return (
                        <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, padding: '6px 8px', borderRadius: 8, background: '#f8fafc' }}>
                          <div style={{ width: 6, height: 6, borderRadius: '50%', background: typeInfo.color, flexShrink: 0 }} />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 12, fontWeight: 600, color: '#1e293b' }}>{s.memberName}</div>
                            <div style={{ fontSize: 11, color: '#94a3b8' }}>{s.date.slice(5)} · {typeInfo.label}{s.note ? ` · ${s.note}` : ''}</div>
                          </div>
                          <button onClick={() => handleDeleteSchedule(s.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#cbd5e1', fontSize: 14, padding: 2 }}>✕</button>
                        </div>
                      );
                    })}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'performance' && (
          <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #f1f5f9' }}>
              <span style={{ fontWeight: 700, fontSize: 18, color: '#1e293b' }}>이번 달 실적</span>
            </div>
            {performance.length === 0 ? (
              <div style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8' }}>노션에서 실적을 입력해주세요</div>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f8fafc' }}>
                    {['제목','목표','달성','달성률'].map(h => (
                      <th key={h} style={{ padding: '12px 20px', textAlign: 'left', fontSize: 13, fontWeight: 600, color: '#64748b', borderBottom: '1px solid #f1f5f9' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {performance.map((p: any) => (
                    <tr key={p.id} style={{ borderBottom: '1px solid #f8fafc' }}>
                      <td style={{ padding: '14px 20px', fontSize: 14, color: '#1e293b', fontWeight: 500 }}>{p.title}</td>
                      <td style={{ padding: '14px 20px', fontSize: 14, color: '#64748b' }}>{p.target?.toLocaleString()}</td>
                      <td style={{ padding: '14px 20px', fontSize: 14, color: '#64748b' }}>{p.achieved?.toLocaleString()}</td>
                      <td style={{ padding: '14px 20px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{ flex: 1, height: 6, background: '#f1f5f9', borderRadius: 99, overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: `${Math.min(p.rate, 100)}%`, background: p.rate >= 100 ? '#10b981' : p.rate >= 70 ? '#6366f1' : '#f59e0b', borderRadius: 99 }} />
                          </div>
                          <span style={{ fontSize: 13, fontWeight: 600, color: p.rate >= 100 ? '#10b981' : p.rate >= 70 ? '#6366f1' : '#f59e0b', minWidth: 40 }}>{p.rate}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </main>

      {/* 일정 등록 모달 */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: '#fff', borderRadius: 20, padding: '2rem', width: 400, boxShadow: '0 20px 60px rgba(0,0,0,0.15)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 18, color: '#1e293b' }}>일정 등록</div>
                <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 2 }}>{selectedDate}</div>
              </div>
              <button onClick={() => setShowModal(false)} style={{ background: '#f1f5f9', border: 'none', borderRadius: 8, width: 32, height: 32, cursor: 'pointer', fontSize: 16, color: '#64748b' }}>✕</button>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>팀원</label>
              <select value={form.memberName} onChange={e => setForm({ ...form, memberName: e.target.value })}
                style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1.5px solid #e2e8f0', fontSize: 14, color: '#1e293b', outline: 'none', background: '#fff' }}>
                {members.map(m => <option key={m.id} value={m.name}>{m.name} {m.department ? `(${m.department})` : ''}</option>)}
                {members.length === 0 && <option value="">노션에 팀원을 먼저 추가해주세요</option>}
              </select>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 8 }}>유형</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {LEAVE_TYPES.map(t => (
                  <button key={t.id} onClick={() => setForm({ ...form, type: t.id })} style={{
                    padding: '10px', borderRadius: 10, border: `1.5px solid ${form.type === t.id ? t.color : '#e2e8f0'}`,
                    background: form.type === t.id ? t.bg : '#fff', cursor: 'pointer',
                    fontSize: 13, fontWeight: 600, color: form.type === t.id ? t.color : '#64748b',
                    transition: 'all 0.15s',
                  }}>{t.label}</button>
                ))}
              </div>
            </div>

            {form.type === 'other' && (
              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>직접 입력</label>
                <input value={form.note} onChange={e => setForm({ ...form, note: e.target.value })}
                  placeholder="내용을 입력해주세요" style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1.5px solid #e2e8f0', fontSize: 14, outline: 'none', boxSizing: 'border-box' }} />
              </div>
            )}

            <button onClick={handleAddSchedule} style={{
              width: '100%', padding: '12px', borderRadius: 12, border: 'none',
              background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', color: '#fff',
              fontSize: 15, fontWeight: 700, cursor: 'pointer', marginTop: 4,
            }}>등록하기</button>
          </div>
        </div>
      )}
    </div>
  );
}