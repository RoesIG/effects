importScripts('estructura-plus.js');onmessage=e=>{try{postMessage(FXEstructuraPlus.solve(e.data.d,e.data.state,150000))}catch{postMessage({estado:'indeterminado'})}};
