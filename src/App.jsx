import { useState, useMemo } from 'react';

const TOKEN_ADDRESS = '0x7Fd9317AD8885A8b68238E151631D2213D049320';
// Note: MetaMask is removed. This app simulates staking behavior locally.

const COLORS = ['#f5f5f0', '#e8e0d8', '#d4c5b9', '#c9b8aa', '#b8a899', '#a89a89'];

function randomBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function App() {
  const [userRole, setUserRole] = useState(null); // 'teacher' or 'student'
  
  const [teacherName, setTeacherName] = useState('Prof. Marbella');
  const [studentName, setStudentName] = useState('');
  const [students, setStudents] = useState([
    { id: 1, name: 'Emmanuel GREEN', wallet: null, status: 'idle', staked: 0 },
    { id: 2, name: 'Emmanuel MACAULAY', wallet: null, status: 'idle', staked: 0 },
    { id: 3, name: 'Gift WARIETA', wallet: null, status: 'idle', staked: 0 },
    { id: 4, name: 'Jennifer EBHODAGHE', wallet: null, status: 'idle', staked: 0 },
    { id: 5, name: 'Joshua Emore', wallet: null, status: 'idle', staked: 0 },
    { id: 6, name: 'Joshua Ukwela', wallet: null, status: 'idle', staked: 0 },
    { id: 7, name: 'Kayode OLUWALANA', wallet: null, status: 'idle', staked: 0 },
    { id: 8, name: 'Kelvin C. Obini', wallet: null, status: 'idle', staked: 0 },
    { id: 9, name: 'Ladepo FOLARANMI', wallet: null, status: 'idle', staked: 0 },
    { id: 10, name: 'Ladipo IPADEOLA', wallet: null, status: 'idle', staked: 0 },
    { id: 11, name: 'Lotanna MADUAGWUNA', wallet: null, status: 'idle', staked: 0 },
    { id: 12, name: 'Nnamdi NDIONU', wallet: null, status: 'idle', staked: 0 },
    { id: 13, name: 'Nwajiunor EDGAR-ODUROMBI', wallet: null, status: 'idle', staked: 0 }
  ]);
  // simulate on-app token balances per wallet address
  const [simBalances, setSimBalances] = useState({});
  // map of wallet -> studentId for one-wallet-per-student enforcement
  const [walletMap, setWalletMap] = useState({});
  
  const [questionOpen, setQuestionOpen] = useState(false);
  const [locked, setLocked] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [message, setMessage] = useState('Set the question and let students stake tokens.');
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  
  const [stakeAmount, setStakeAmount] = useState(10);
  const [correctPoints, setCorrectPoints] = useState(50);
  const [wrongPoints, setWrongPoints] = useState(10);

  const raisedStudents = useMemo(
    () => students.filter((s) => s.status === 'raised'),
    [students]
  );
  const selectedStudent = students.find((s) => s.id === selectedId) || null;
  const anglePer = students.length > 0 ? 360 / students.length : 0;

  const setTeacherRole = () => {
    setUserRole('teacher');
    setMessage(`Teacher mode active. Stake ${stakeAmount} tokens to raise hands.`);
  };

  const setStudentRole = () => {
    setUserRole('student');
    setMessage('Student mode active. Raise your hand with stake.');
  };

  const addStudent = () => {
    const trimmed = studentName.trim();
    if (!trimmed) return;
    setStudents((prev) => [
      ...prev,
      { id: Date.now(), name: trimmed, status: 'idle', staked: 0 }
    ]);
    setStudentName('');
    setMessage(`${trimmed} added to class.`);
  };

  const requestAnswer = () => {
    setQuestionOpen(true);
    setLocked(false);
    setSelectedId(null);
    setMessage(`Question open. Students stake ${stakeAmount} tokens to raise hand. Correct: +${correctPoints}, Wrong: -${wrongPoints}`);
  };

  const lockOpening = () => {
    setLocked(true);
    setMessage('Hand-raising locked. Spin to select.');
  };

  const getFirstName = (name) => name.split(' ')[0] || name;

  const raiseHand = (id) => {
    // legacy raise hand used when stake already set
    setStudents((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: 'raised', staked: stakeAmount } : s))
    );
    const student = students.find((s) => s.id === id);
    setMessage(`${student.name} raised hand (stake recorded).`);
  };

  const connectStudentWallet = (studentId) => {
    const input = window.prompt('Enter a simulated wallet address for this student (any string)');
    if (!input) return;
    const addr = input.trim();
    // prevent same wallet assigned twice
    const already = Object.entries(walletMap).find(([w, sid]) => w.toLowerCase() === addr.toLowerCase());
    if (already) {
      alert('This wallet is already assigned to another student. Use a unique wallet per student.');
      return;
    }
    // give default balance if new
    setSimBalances((prev) => ({ ...prev, [addr]: prev[addr] ?? 1000 }));
    setStudents((prev) => prev.map((s) => (s.id === studentId ? { ...s, wallet: addr } : s)));
    setWalletMap((prev) => ({ ...prev, [addr]: studentId }));
    setMessage('Wallet connected for student. Default balance: 1000 tokens.');
  };

  const stakeAndRaise = (studentId) => {
    const student = students.find((s) => s.id === studentId);
    if (!student) return;
    if (!student.wallet) {
      alert('Please connect a wallet first.');
      return;
    }
    const addr = student.wallet;
    const balance = simBalances[addr] ?? 0;
    if (balance < stakeAmount) {
      alert('Insufficient simulated balance to stake.');
      return;
    }
    // deduct balance
    setSimBalances((prev) => ({ ...prev, [addr]: prev[addr] - stakeAmount }));
    setStudents((prev) => prev.map((s) => (s.id === studentId ? { ...s, status: 'raised', staked: stakeAmount } : s)));
    setMessage(`${student.name} staked ${stakeAmount} tokens and raised hand.`);
  };

  const spinWheel = () => {
    if (raisedStudents.length === 0) {
      setMessage('No raised hands available.');
      return;
    }
    if (isSpinning) return;

    setIsSpinning(true);
    const winnerIndex = randomBetween(0, raisedStudents.length - 1);
    const winner = raisedStudents[winnerIndex];
    const winnerIndexFull = students.findIndex((s) => s.id === winner.id);
    const baseRotation = 720 + winnerIndexFull * anglePer;
    const extra = randomBetween(0, Math.max(1, Math.floor(anglePer) - 1));
    const spinTo = rotation + baseRotation + extra;

    setRotation(spinTo);

    setTimeout(() => {
      setSelectedId(winner.id);
      setMessage(`${winner.name} selected to answer!`);
      setIsSpinning(false);
    }, 2000);
  };

  const markCorrect = () => {
    if (!selectedStudent) return;
    setStudents((prev) =>
      prev.map((s) =>
        s.id === selectedStudent.id ? { ...s, status: 'removed' } : s
      )
    );
    setSelectedId(null);
    setMessage(`${selectedStudent.name} correct! +${correctPoints} points.`);
  };

  const markWrong = () => {
    if (!selectedStudent) return;
    setStudents((prev) =>
      prev.map((s) =>
        s.id === selectedStudent.id ? { ...s, status: 'removed' } : s
      )
    );
    setSelectedId(null);
    setMessage(`${selectedStudent.name} incorrect. -${wrongPoints} points.`);
  };

  const resetRound = () => {
    setQuestionOpen(false);
    setLocked(false);
    setSelectedId(null);
    setStudents((prev) =>
      prev.map((s) =>
        s.status === 'removed' ? s : { ...s, status: 'idle', staked: 0 }
      )
    );
    setMessage('Round reset.');
  };

  return (
    <div className="page">
      <header>
        <h1>Class Spinner</h1>
        <p className="tagline">Nordic Elegance Meets Education</p>
      </header>

      {!userRole ? (
        <section className="panel role-select">
          <h2>Select Your Role</h2>
          <p className="info-text">MetaMask has been removed. This app now simulates token staking directly in the interface.</p>
          <div className="button-row" style={{ marginTop: '20px' }}>
            <button onClick={setTeacherRole}>Teacher</button>
            <button onClick={setStudentRole}>Student</button>
          </div>
        </section>
      ) : userRole === 'teacher' ? (
        <>
          <section className="panel teacher-panel">
            <h2>Teacher Controls</h2>
            <p className="info-text">Start by clicking Request Question. Then students connect wallets and Stake & Raise. Lock hands only once all students are ready.</p>
            <div className="field-row">
              <label>Teacher Name</label>
              <input value={teacherName} onChange={(e) => setTeacherName(e.target.value)} />
            </div>
            <div className="field-row">
              <label>Stake Amount (tokens)</label>
              <input type="number" value={stakeAmount} onChange={(e) => setStakeAmount(Number(e.target.value))} />
            </div>
            <div className="field-row">
              <label>Correct Points</label>
              <input type="number" value={correctPoints} onChange={(e) => setCorrectPoints(Number(e.target.value))} />
            </div>
            <div className="field-row">
              <label>Wrong Points</label>
              <input type="number" value={wrongPoints} onChange={(e) => setWrongPoints(Number(e.target.value))} />
            </div>
            <div className="button-row">
              <button onClick={requestAnswer}>Request Question</button>
              <button onClick={lockOpening} disabled={!questionOpen || locked}>Lock Hands</button>
              <button onClick={resetRound}>Reset Round</button>
            </div>
            <div className="button-row">
              <button onClick={spinWheel} disabled={raisedStudents.length === 0 || isSpinning || selectedStudent}>
                {isSpinning ? 'Spinning...' : 'Spin'}
              </button>
              <button onClick={markCorrect} disabled={!selectedStudent}>✓ Correct</button>
              <button onClick={markWrong} disabled={!selectedStudent}>✗ Wrong</button>
            </div>
            <div className="status-card">
              <p>{message}</p>
              <p>Raised hands: {raisedStudents.length}</p>
              {selectedStudent && <p>Selected: <strong>{selectedStudent.name}</strong></p>}
            </div>
          </section>

          <section className="panel teacher-student-list">
            <h2>Class Roster</h2>
            <p className="info-text">This roster shows everyone in the class. Click Raise to send a student into the spinner once the question is open.</p>
            <div className="student-list">
                  {students.map((student) => {
                const canRaise = questionOpen && !locked && student.status === 'idle';
                return (
                  <div key={student.id} className={`student-row ${student.status === 'removed' ? 'removed' : ''}`}>
                    <span className="student-name">{student.name}</span>
                    <span className={`status-badge ${student.status}`}>{student.status === 'raised' ? 'Raised' : student.status}</span>
                    <button onClick={() => canRaise && raiseHand(student.id)} disabled={!canRaise}>
                      {canRaise ? 'Raise' : 'Locked'}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="panel spinner-panel">
            <h2>The Spinner</h2>
            <div className="spinner-stage">
              <div className="wheel-container">
                <div className="wheel" style={{ transform: `rotate(${rotation}deg)` }}>
                  {students.length > 0 ? (
                    students.map((student, index) => {
                      const rotate = index * anglePer;
                      const color = COLORS[index % COLORS.length];
                      const isActive = student.status === 'raised';
                      const isRemoved = student.status === 'removed';
                      return (
                        <div
                          className={`segment ${isActive ? 'active' : ''} ${isRemoved ? 'removed' : ''}`}
                          key={student.id}
                          style={{ transform: `rotate(${rotate}deg)`, backgroundColor: color }}
                        >
                          <span className={`segment-label ${isActive ? 'active-label' : ''} ${isRemoved ? 'removed-label' : ''}`}>{getFirstName(student.name)}</span>
                        </div>
                      );
                    })
                  ) : (
                    <div className="wheel-empty">No students</div>
                  )}
                  <div className="hole" />
                </div>
                <div className="pointer">✦</div>
              </div>
            </div>
          </section>
        </>
      ) : (
        <>
          <section className="panel student-panel">
            <h2>Students</h2>
            <p className="info-text">Connect a simulated wallet, then stake to raise your hand once the teacher opens the question.</p>
            <div className="student-list">
              {students.map((student) => {
                const connected = !!student.wallet;
                const balance = connected ? (simBalances[student.wallet] ?? 0) : 0;
                const shortWallet = connected ? `${student.wallet.slice(0, 6)}...${student.wallet.slice(-4)}` : null;
                const canStake = questionOpen && !locked && student.status === 'idle' && connected;
                const waitLabel = !questionOpen ? 'Waiting for teacher' : locked ? 'Hands locked' : student.status !== 'idle' ? 'Already raised' : 'Ready to stake';
                return (
                  <div key={student.id} className="student-row">
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
                      <span className="student-name">{student.name}</span>
                      <span className={`status-badge ${student.status}`}>{student.status === 'raised' ? `Staked ${student.staked}` : student.status}</span>
                      {connected ? (
                        <span className="wallet-small">{shortWallet} • {balance} tk</span>
                      ) : (
                        <button onClick={() => connectStudentWallet(student.id)}>Connect Wallet</button>
                      )}
                    </div>
                    <div>
                      {connected ? (
                        <button onClick={() => stakeAndRaise(student.id)} disabled={!canStake}>
                          {canStake ? 'Stake & Raise' : waitLabel}
                        </button>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default App;
