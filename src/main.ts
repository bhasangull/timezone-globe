import {mount} from 'svelte';
import TimezoneGlobe from './components/lab/TimezoneGlobe.svelte';

const locale = new URLSearchParams(location.search).get('lang') === 'tr' ? 'tr' : 'en';
document.documentElement.lang = locale;
mount(TimezoneGlobe, {target:document.getElementById('app')!,props:{locale}});

