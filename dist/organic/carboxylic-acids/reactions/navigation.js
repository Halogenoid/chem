'use strict';

const acidLinks = (() => {
  const carbonyl='/organic/carbonyl/addition/?group=';
  const alcohol='/organic/alcohol/';
  const connections={
    ionization:['protonation',['カルボン酸の酸性','../#acidity'],['酸性・塩基性の比較','../../reaction-guide/#strength'],['ギ酸イオンの構造','../#structure']],
    hvz:[['酸臭化物の生成','../#bromide'],['α 炭素・α 水素','../../notation/#positions'],['ケトンのエノール化',carbonyl+'alpha&reaction=enol&substrate=acid'],'alkylation'],
    fischer:['tertiary','acylium','lactone','amide',['酢酸とエタノールの平衡','../#ester'],['エステルの還元',alcohol+'reduction/?reaction=lialh4&substrate=ester']],
    lactone:['delta','lactide','fischer',['環の大きさを比較','../#hydroxy']],
    dehydration:['amide','nitrile',['第一級アミドの脱水','../#amide']],
    anilide:['amide','nylon',['アミンとの反応','../#amide']],
    nylon:['anilide','condensation',['繰り返し単位','../#polyamide']],
    'li-acid':['li-ketone','carbonation','lithium',['有機リチウム試薬の調製','../../substitution-elimination/#organolithium']],
    'li-ketone':['li-acid','lithium','carbonation'],
    amide:['dehydration','anilide','nylon','ionization','nitrile','fischer'],
    chloride:[['酸臭化物の生成','../#bromide'],['酸塩化物の Rosenmund 還元',carbonyl+'synthesis&reaction=acyl&substrate=rosenmund'],['アルコールと SOCl₂',alcohol+'halogenation/?reaction=socl2&substrate=without-pyridine'],'hvz'],
    protonation:['carbonation','lithium',['グリニャール試薬の調製','../../grignard/']],
    lithium:['li-ketone','protonation',['有機リチウム試薬の調製','../../substitution-elimination/#organolithium'],['ケトンと EtLi',carbonyl+'carbon&reaction=lithium&substrate=ketone']],
    lah:['borane',['アセトアルデヒドの還元',alcohol+'reduction/?reaction=lialh4&substrate=aldehyde'],['エタノールの酸化',alcohol+'oxidation/?reaction=ethanol&substrate=water']],
    borane:['lah',['ケトンのボラン還元',carbonyl+'reduction&reaction=borane&substrate=borane']],
    'beta-keto':['anion','malonic','kolbe',['ケト–エノール互変異性',carbonyl+'alpha&reaction=enol&substrate=acid'],['ジカルボン酸の加熱','../#diacids']],
    kolbe:['hunsdiecker','beta-keto',['脱炭酸の経路','../#electrolysis']],
    tertiary:['fischer','acylium',['アルコールの反応','../../alcohol/#ester'],['三つの経路を比較','../#ester']],
    acylium:['fischer','tertiary',['アルコールの反応','../../alcohol/#ester'],['三つの経路を比較','../#ester']],
    delta:['lactone','lactide',['解説に戻る','../#hydroxy']],
    lactide:['pla','condensation','lactone',['解説に戻る','../#lactide-ring']],
    condensation:['nylon','pla','pcl','lactide',['解説に戻る','../#polyester']],
    pla:['lactide','condensation','pcl',['解説に戻る','../#polyester']],
    pcl:['pla','condensation','delta',['解説に戻る','../#polyester']],
    anion:['beta-keto','kolbe','hunsdiecker',['解説に戻る','../#carbanion']],
    hunsdiecker:['kolbe','anion',['解説に戻る','../#silver']],
    oxalic:['malonic','anion',['解説に戻る','../#diacids']],
    malonic:['oxalic','beta-keto','succinic',['解説に戻る','../#diacids']],
    succinic:['glutaric','adipic','malonic',['解説に戻る','../#diacids']],
    glutaric:['succinic','adipic',['解説に戻る','../#diacids']],
    adipic:['pimelic','glutaric',['解説に戻る','../#diacids']],
    pimelic:['adipic','glutaric',['解説に戻る','../#diacids']],
    nitrile:['dehydration',['シアノヒドリンの加水分解',carbonyl+'carbon&reaction=nitrile&substrate=acid'],'amide','carbonation'],
    alkylation:['hvz',['SN2 の背面攻撃','../../substitution-elimination/sn2/'],'carbonation'],
    carbonation:['li-acid','protonation',['グリニャール試薬の調製','../../grignard/'],['プロパナールの酸化',carbonyl+'oxidation&reaction=oxidize&substrate=acid']]
  };
  const catalog=new Map(acidCatalog.filter(e=>e.slug).map(e=>[e.slug,e]));
  const links=new Map();
  for(const route of chapters.carboxylicAcids){
    const item=catalog.get(route.slug);
    const related=connections[route.slug].map(target=>{
      if(Array.isArray(target))return target;
      const dest=catalog.get(target);
      return [dest.title,dest.href];
    });
    if(typeof pathways!=='undefined'){
      const others={'beta-keto':['ketoacid','unsaturated'],anion:['trichloro','aromatic'],kolbe:['mixed-kolbe'],hunsdiecker:['decarb-halogen'],chloride:['pcl'],succinic:['anhydride'],glutaric:['anhydride'],alkylation:['diacid-carbon'],nitrile:['diacid-carbon'],adipic:['acid-process']};
      for(const key of others[route.slug]??[]){
        const target=pathways.byId[key];
        related.push([target.title,target.href]);
      }
    }
    links.set(route.slug,related);
    route.onSelect=()=>{
      const url=new URL(location.href);
      url.searchParams.set('reaction',item.slug);
      if(url.href!==location.href)history.replaceState(history.state,'',url);
      document.title=item.title+' | カルボン酸 | Chem';
      document.getElementById('groupTitle').textContent=item.group;
      const subtitle=document.getElementById('english');
      subtitle.textContent=({pla:'PLA',pcl:'PCL',nylon:'Nylon 66'})[item.slug] ?? (['hvz','fischer','kolbe','hunsdiecker'].includes(item.slug) ? item.english : '');
      document.getElementById('overall').textContent=item.equation;
      document.getElementById('related').replaceChildren(...related.map(([label,href])=>{
        const link=document.createElement('a');
        link.href=href;
        link.textContent=label;
        return link;
      }));
    };
  }
  return links;
})();
