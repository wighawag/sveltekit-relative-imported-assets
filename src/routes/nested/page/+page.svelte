<script>
	import logo from '#lib/logo.svg';
	import {asset} from '$app/paths';
</script>

<!-- an imported asset: absolute in the prerendered HTML -->
<img src={logo} alt="imported" />

<!-- a static asset through asset(): relative, as paths.relative says -->
<img src={asset('/favicon.svg')} alt="static" />
