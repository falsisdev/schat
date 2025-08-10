import ChessBoard from '../components/ChessBoard'

export default defineComponent({
  render () {
    return (
        <div class="flex flex-col gap-5 items-center justify-center h-screen bg-slate-900 text-gray-200">
            <div class="flex flex-col">
                <h1 class="text-3xl font-bold">Schat</h1>
                <span class="text-md">A simple chess app made with Nuxt 4</span>
            </div>
            <ChessBoard isStarted={true} />
        </div>
    )
  }
})