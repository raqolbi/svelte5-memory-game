// Where the app starts when it runs on its own page (index.html).
// mount() puts the App component into the empty <div id="app">.
import { mount } from 'svelte'
import './app.css'
import App from './App.svelte'

const app = mount(App, {
  target: document.getElementById('app')!,
})

export default app
