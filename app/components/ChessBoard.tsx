import * as ChessJS from 'chess.js';
const Chess = ChessJS.Chess;

export default defineComponent({
  props: {
    isStarted: Boolean,
    flipped: {
      type: Boolean,
      default: false,
    },
  },
  setup(props) {
    const isFlipped = ref(props.flipped);

    const chess = reactive({
      instance: new Chess(),
      history: [] as string[],
      positions: [] as string[],
      current: 0,
    });

    chess.positions.push(chess.instance.fen());

    const selected = ref<{from: string|null, to: string|null}>({from: null, to: null});

    function tryMove(from: string, to: string) {
      if (from === to) return;
      const move = chess.instance.move({ from, to, promotion: 'q' });
      if (move) {
        chess.history = chess.instance.history({ verbose: false });
        chess.positions = chess.instance.history({ verbose: false }).reduce((acc: string[], _: string, idx: number) => {
          const temp = new Chess();
          for (let i = 0; i <= idx; i++) temp.move(chess.history[i]!);
          acc.push(temp.fen());
          return acc;
        }, [new Chess().fen()]);
        chess.current = chess.history.length;
        selected.value.from = null;
        return true;
      } else {
        selected.value.from = null;
        return false;
      }
    }

    function onSquareClick(file: string, rank: number) {
      const square = file + rank;
      const piece = chess.instance.get(square as any);
      if (!selected.value.from) {

        if (piece && ((chess.instance.turn() === 'w' && piece.color === 'w') || (chess.instance.turn() === 'b' && piece.color === 'b'))) {
          selected.value.from = square;
        }
      } else {
        if (piece && ((chess.instance.turn() === 'w' && piece.color === 'w') || (chess.instance.turn() === 'b' && piece.color === 'b'))) {
          selected.value.from = square;
        } else {
          tryMove(selected.value.from, square);
        }
      }
    }

    function onDragStart(e: DragEvent, file: string, rank: number) {
      const square = file + rank;
      const piece = chess.instance.get(square as any);
      if (!piece || (chess.instance.turn() === 'w' && piece.color !== 'w') || (chess.instance.turn() === 'b' && piece.color !== 'b')) {
        e.preventDefault();
        return;
      }
      e.dataTransfer?.setData('text/plain', square);
    }

    function onDrop(e: DragEvent, file: string, rank: number) {
      e.preventDefault();
      const from = e.dataTransfer?.getData('text/plain');
      const to = file + rank;
      if (from) {
        tryMove(from, to);
      }
    }

    function onDragOver(e: DragEvent) {
      e.preventDefault();
    }

    function goBack() {
      if (chess.current > 0) {
        chess.current--;
        const temp = new Chess();
        for (let i = 0; i < chess.current; i++) temp.move(chess.history[i]!);
        chess.instance.load(temp.fen());
      }
    }
    function goForward() {
      if (chess.current < chess.history.length) {
        chess.current++;
        const temp = new Chess();
        for (let i = 0; i < chess.current; i++) temp.move(chess.history[i]!);
        chess.instance.load(temp.fen());
      }
    }
    function goToMove(idx: number) {
      chess.current = idx;
      const temp = new Chess();
      for (let i = 0; i < idx; i++) temp.move(chess.history[i]!);
      chess.instance.load(temp.fen());
    }

    const boardMatrix = computed(() => {
      const temp = new Chess();
      temp.load(chess.positions[chess.current] || chess.instance.fen());
      const board = temp.board();
      return board.map((row: any[]) => row.map((piece: any) => piece ? (piece.color === 'w' ? 'w' : 'b') + piece.type.toUpperCase() : null));
    });
    const files = ['a','b','c','d','e','f','g','h'];
    const ranks = [8,7,6,5,4,3,2,1];

    function flipBoard() {
      isFlipped.value = !isFlipped.value;
    }

    const pieceImg: Record<string, string> = {
      wK: 'https://images.chesscomfiles.com/chess-themes/pieces/wood/150/wk.png',
      wQ: 'https://images.chesscomfiles.com/chess-themes/pieces/wood/150/wq.png',
      wR: 'https://images.chesscomfiles.com/chess-themes/pieces/wood/150/wr.png',
      wB: 'https://images.chesscomfiles.com/chess-themes/pieces/wood/150/wb.png',
      wN: 'https://images.chesscomfiles.com/chess-themes/pieces/wood/150/wn.png',
      wP: 'https://images.chesscomfiles.com/chess-themes/pieces/wood/150/wp.png',
      bK: 'https://images.chesscomfiles.com/chess-themes/pieces/wood/150/bk.png',
      bQ: 'https://images.chesscomfiles.com/chess-themes/pieces/wood/150/bq.png',
      bR: 'https://images.chesscomfiles.com/chess-themes/pieces/wood/150/br.png',
      bB: 'https://images.chesscomfiles.com/chess-themes/pieces/wood/150/bb.png',
      bN: 'https://images.chesscomfiles.com/chess-themes/pieces/wood/150/bn.png',
      bP: 'https://images.chesscomfiles.com/chess-themes/pieces/wood/150/bp.png',
    };

    const initialPosition = [
      ['bR','bN','bB','bQ','bK','bB','bN','bR'],
      ['bP','bP','bP','bP','bP','bP','bP','bP'],
      [null,null,null,null,null,null,null,null],
      [null,null,null,null,null,null,null,null],
      [null,null,null,null,null,null,null,null],
      [null,null,null,null,null,null,null,null],
      ['wP','wP','wP','wP','wP','wP','wP','wP'],
      ['wR','wN','wB','wQ','wK','wB','wN','wR'],
    ];

    return () => {
      const displayFiles = isFlipped.value ? [...files].reverse() : files;
      const displayRanks = isFlipped.value ? [...ranks].reverse() : ranks;
      let displayPosition = props.isStarted
        ? (isFlipped.value ? [...boardMatrix.value].reverse().map(row => [...row].reverse()) : boardMatrix.value)
        : (isFlipped.value ? [...initialPosition].reverse().map(row => [...row].reverse()) : initialPosition);
      return (
        <div class="flex flex-row gap-8">
          <div>
            <button class="mb-2 px-2 py-1 text-xs rounded bg-slate-700 text-gray-200 hover:bg-slate-600 border border-slate-500" onClick={flipBoard} title="Tahtayı çevir">↺ Çevir</button>
            <div
              class="grid"
              style={{
                gridTemplateColumns: 'repeat(8, 4.5rem)',
                gridTemplateRows: 'repeat(8, 4.5rem)',
                backgroundImage: 'url(https://images.chesscomfiles.com/chess-themes/boards/dark_wood/200.png)',
                backgroundSize: 'cover',
                borderRadius: '0.5rem',
                boxShadow: '0 4px 24px 0 rgba(0,0,0,0.25)'
              }}
            >
              {displayRanks.map((rank, rowIdx) =>
                displayFiles.map((file, colIdx) => {
                  const showFile = rowIdx === 7;
                  const showRank = colIdx === 0;
                  const isLightSquare = (rowIdx + colIdx) % 2 === 0;
                  const piece = displayPosition?.[rowIdx]?.[colIdx] ?? null;
                  const labelStyle = isLightSquare
                    ? 'color:#865d39;'
                    : 'color:#f0dab1;';
                  const isSelected = selected.value.from === file + rank;
                  return (
                    <div
                      key={`${file}${rank}`}
                      class={`relative${isSelected ? ' border-4 border-slate-900' : ''}`}
                      style="width:4.5rem;height:4.5rem;background:transparent;"
                      onClick={() => props.isStarted && onSquareClick(file, rank)}
                      onDrop={props.isStarted ? (e => onDrop(e as DragEvent, file, rank)) : undefined}
                      onDragover={props.isStarted ? onDragOver : undefined}
                    >
                      {piece && pieceImg[piece] && (
                        <img
                          src={pieceImg[piece]}
                          alt={piece}
                          class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 select-none"
                          style="width:3.7rem; height:3.7rem; user-select:none; pointer-events:none;"
                          draggable={props.isStarted ? true : false}
                          onDragstart={props.isStarted ? (e => onDragStart(e as DragEvent, file, rank)) : undefined}
                        />
                      )}
                      {showFile && (
                        <span class="absolute left-1 bottom-1 text-xs font-bold select-none" style={labelStyle}>{file}</span>
                      )}
                      {showRank && (
                        <span class="absolute left-1 top-1 text-xs font-bold select-none" style={labelStyle}>{rank}</span>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
          <div class="flex flex-col min-w-[240px] max-h-[36rem] overflow-y-auto bg-slate-800/80 rounded p-2 gap-2 mt-8">
            <div class="flex gap-2 mb-2">
              <button class="px-2 py-1 rounded bg-slate-600 text-gray-200 border border-slate-500 hover:bg-slate-500" onClick={goBack}>&lt;</button>
              <button class="px-2 py-1 rounded bg-slate-600 text-gray-200 border border-slate-500 hover:bg-slate-500" onClick={goForward}>&gt;</button>
            </div>
            <table class="text-xs text-gray-100 w-full">
              <tbody>
                {Array.from({length: Math.ceil(chess.history.length / 2)}).map((_, i) => (
                  <tr key={i}>
                    <td class="pr-2 text-right text-slate-400 select-none">{i + 1}.</td>
                    <td>
                      {chess.history[i * 2] && (
                        <button
                          class={`px-1 py-0.5 rounded ${chess.current === i * 2 + 1 ? 'bg-slate-900 text-gray-200 font-bold' : 'hover:bg-slate-700'}`}
                          onClick={() => goToMove(i * 2 + 1)}
                        >
                          {chess.history[i * 2]}
                        </button>
                      )}
                    </td>
                    <td>
                      {chess.history[i * 2 + 1] && (
                        <button
                          class={`px-1 py-0.5 rounded ${chess.current === i * 2 + 2 ? 'bg-slate-900 text-gray-200 font-bold' : 'hover:bg-slate-700'}`}
                          onClick={() => goToMove(i * 2 + 2)}
                        >
                          {chess.history[i * 2 + 1]}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    };
  }
});