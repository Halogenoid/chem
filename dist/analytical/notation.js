// Display equations use the same renderer as the quantum lessons. For prose,
// translate the complete sentence first so each language keeps its word order.
'use strict';
(()=>{
  if(!window.katex)return;
  const tex=String.raw;
  const terms={
    'γ':tex`\gamma`,
    'm₀':'m_0','s_b':'s_b','C_B':'C_B','x₀':'x_0','v₊':'v_+','v₋':'v_-',
    's/√n':tex`s/\sqrt n`,'x/C':tex`x/C`,
    'log₁₀':tex`\log_{10}`,'R²':'R^2','s²':'s^2',
    'zᵢ²':'z_i^2','Sₚ':'S_p','S₀':'S_0','S₁':'S_1','V₁':'V_1','V₂':'V_2',
    'Vₓ':'V_x','Vₛ':'V_s','cₛ':'c_s','c₁':'c_1','ΔV':tex`\Delta V`,
    'αᵢ':tex`\alpha_i`,'MₘNₙ':tex`\mathrm{M}_m\mathrm{N}_n`,
    'μ':tex`\mu`,'α':tex`\alpha`,'ρ':tex`\rho`,'Δ':tex`\Delta`,
    'μg':tex`\mu\mathrm{g}`,
    'pH':tex`\mathrm{pH}`,'pOH':tex`\mathrm{pOH}`,'pK':tex`\mathrm pK`,
    't*':'t^*',
    '[HPO₄²⁻]/[H₂PO₄⁻]':tex`\frac{[\mathrm{HPO}_4^{2-}]}{[\mathrm H_2\mathrm{PO}_4^-]}`
  };
  for(const letter of 'axdfCz')terms[letter+'ᵢ']=letter+'_i';
  for(const [i,sub] of Object.entries({'ₐ':'a','₁':'1','₂':'2','₃':'3','₄':'4'})){
    terms['K'+i]='K_'+sub;
    terms['pK'+i]=tex`\mathrm pK_`+sub;
  }
  for(const symbol of 'K Q F t s n c x y z m M a b h r V X L G S H T B C D u k w j'.split(' '))terms[symbol]=symbol;
  const species='A⁻ A⁺ B⁻ HA HA⁻ H₂A AB HOAc OAc⁻ OH⁻ H⁺ H₃O⁺ NH₃ NH₄⁺ NH₄Cl Cl⁻ Na⁺ K⁺ I⁻ F⁻ S²⁻ KCl NaCl HCl NaOH NaHA NaHCO₃ CH₃COONa CH₃COOH CH₃COO⁻ H₂S H₃PO₄ H₂PO₄⁻ HPO₄²⁻ PO₄³⁻ NaH₂PO₄ Na₂HPO₄ Na₃PO₄ Na₂H₂Y H₂Y²⁻ H₄Y CO₂* H₂CO₃ CaCl₂ CaF₂ Al₂(SO₄)₃'.split(' ');
  for(const s of species){
    const formula=s.replace(/[A-Za-z]+/g,v=>'\\mathrm{'+v+'}')
      .replace(/[₀-₉]/g,v=>'_'+(v.charCodeAt(0)-8320))
      .replace(/[²³]?[⁺⁻]|\*/g,v=>'^{'+v.normalize('NFKC').replace('−','-')+'}');
    terms[s]=formula;
    terms['['+s+']']='['+formula+']';
  }
  const keys=Object.keys(terms).sort((a,b)=>b.length-a.length)
    .map(key=>key.replace(/[.*+?^$()|[\]\\]/g,'\\$&'));
  const pattern=new RegExp('(?<![a-zA-Z0-9])(?:'+keys.join('|')+'|10[⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+)(?![a-zA-Z0-9])','g');
  const sources=new Map();
  function applyMath(){
    for(const [node,source] of sources){
      const sentence=window.ChemLanguage?.translate(source)??source;
      const parts=document.createDocumentFragment();
      let end=0;
      for(const match of sentence.matchAll(pattern)){
        const token=match[0];
        // Leave English articles and the C in °C in the surrounding typeface.
        if((token==='a'&&document.documentElement.lang==='en')||sentence[match.index-1]==='°')continue;
        // Keep w/v and w/w in the same typeface as v/v.
        if(token==='w'&&(sentence[match.index-1]==='/'||sentence[match.index+1]==='/'))continue;
        parts.append(sentence.slice(end,match.index));
        const expression=terms[token]??'10^{'+token.slice(2).normalize('NFKC').replace('−','-')+'}';
        const span=document.createElement('span');
        katex.render(expression,span,{throwOnError:false});
        parts.append(span);
        end=match.index+token.length;
      }
      parts.append(sentence.slice(end));
      node.replaceChildren(parts);
    }
  }
  for(const el of document.querySelectorAll('.inline-eq'))katex.render(el.textContent,el,{throwOnError:false});
  for(const node of document.querySelectorAll('.panel p,.panel dt,.panel dd,.panel summary>span,.panel label>span')){
    if(node.childElementCount||node.hasAttribute('data-no-i18n'))continue;
    const source=window.ChemLanguage?.original(node)??node.textContent;
    if(source.search(pattern)<0)continue;
    sources.set(node,source);
    node.setAttribute('data-no-i18n','');
  }
  applyMath();
  document.addEventListener('chem-language',applyMath);
})();
