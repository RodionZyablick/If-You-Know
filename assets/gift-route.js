(function(){
  const from=new URL(location.href);
  if(from.searchParams.has('gift'))location.replace(new URL('./terminal.html'+from.search,from));
  else if(from.hash.startsWith('#gift='))location.replace(new URL('./classic.html'+from.hash,from));
})();
