export default {
  async fetch(request, env) {
    const url=new URL(request.url),pathname=decodeURIComponent(url.pathname);
    if(pathname.startsWith('/media/')){
      const key=pathname.slice(7);
      if(key!=='resume/li-tianjiao.jpg'&&!/^(unmoored|bsa|mars|station)\/case-[a-z0-9-]+\.(jpg|png|webp|mp4)$/.test(key)&&!['water/depth-demo.gif','water/depth-fast.gif','water/color-transition.gif','water/refraction.gif','water/color-range.gif','water/reflection.gif','water/reflection-light.gif','water/glints.gif','water/ripples.gif'].includes(key)&&!/^water\/demo-(depth-fast|color-transition|color-range|refraction|reflection|reflection-light|glints|ripples)-v1\.mp4$/.test(key)&&!/^(unmoored|bsa|mars|station|water)\/(index(?:-fast-v1)?\.m3u8|init\.mp4|segment-\d+\.m4s)$/.test(key))return new Response('Not found',{status:404});
      if(!env.BUCKET)return new Response('Media storage unavailable',{status:503});
      if(request.method==='PUT'){
        if(!env.MEDIA_UPLOAD_KEY||request.headers.get('X-Media-Upload-Key')!==env.MEDIA_UPLOAD_KEY)return new Response('Forbidden',{status:403});
        await env.BUCKET.put(key,request.body,{httpMetadata:{contentType:request.headers.get('Content-Type')||'application/octet-stream'}});
        return new Response(null,{status:204});
      }
      if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405});
      const object=request.method==='HEAD'?await env.BUCKET.head(key):await env.BUCKET.get(key,{range:request.headers});
      if(!object)return new Response('Not found',{status:404});
      const headers=new Headers();object.writeHttpMetadata(headers);headers.set('ETag',object.httpEtag);headers.set('Accept-Ranges','bytes');headers.set('Cache-Control','private, max-age=3600');
      let status=200;
      if(object.range&&(key!=='resume/li-tianjiao.jpg'||request.headers.has('Range'))){const {offset,length}=object.range;headers.set('Content-Range',`bytes ${offset}-${offset+length-1}/${object.size}`);headers.set('Content-Length',length);status=206}else headers.set('Content-Length',object.size);
      return new Response(request.method==='HEAD'?null:object.body,{status,headers});
    }
    if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405});
    const file=STATIC_FILES[pathname==='/'?'/index.html':pathname];
    if(!file)return new Response('Not found',{status:404});
    const bytes=Uint8Array.from(atob(file.data),x=>x.charCodeAt(0));
    if(file.type==='video/mp4'){
      const headers=new Headers({'Content-Type':file.type,'Cache-Control':'private, max-age=86400','Accept-Ranges':'bytes'});
      const range=/^bytes=(\d+)-(\d*)$/.exec(request.headers.get('Range')||'');
      let start=0,end=bytes.length-1,status=200;
      if(range){
        start=Number(range[1]);end=range[2]?Math.min(Number(range[2]),end):end;
        if(start>end)return new Response(null,{status:416,headers:{'Content-Range':`bytes */${bytes.length}`}});
        status=206;headers.set('Content-Range',`bytes ${start}-${end}/${bytes.length}`);
      }
      headers.set('Content-Length',String(end-start+1));
      return new Response(request.method==='HEAD'?null:bytes.subarray(start,end+1),{status,headers});
    }
    const reusable=/\.(png|jpg|gif|woff2)$/.test(pathname);
    return new Response(request.method==='HEAD'?null:bytes,{headers:{'Content-Type':file.type,'Cache-Control':reusable?'private, max-age=86400':'no-cache'}});
  }
};
