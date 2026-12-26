"""Refresh prices.js from the Ministry of the Interior open sales data. The page reads it by district: run tools/pack.cjs afterwards.

data/sales.csv keeps every relevant raw row with the file it came from. Each run adds
releases that are not stored yet, and replaces a quarter's releases once its season
file is out. Nothing is written when a download is broken or the totals drop.
"""
import collections, csv, datetime, functools, io, json, os, re, statistics, subprocess, sys, tempfile, zipfile

import parts
import plots

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STORE = os.path.join(ROOT, 'data', 'sales.csv')
SITE = 'https://plvr.land.moi.gov.tw/'
STAR = '和宜世界巨星'
# Text in the registered project name -> name on the map
PRESALE = {'國城': '國城寳實', '浩瀚': '浩瀚無極', '厚森': '平實薈・厚森', '夢公園': '清景麟夢公園', '艾美': '艾美新時代', '巨星': STAR,
           '虎隱': '宗大虎隱', 'PARK626': '日東昇 Park626 森美', '春福裕境': '春福裕境', 'VA6': '永龍 VA6 巴哈', '舜之璽': '舜之璽', '府都KT': '府都KT',
           '仰哲': '仰哲', '謙謙': '謙謙', '祥閤VII': '祥閤VII',
           '松丹達麗': '松丹達麗', '研森': '研森', '巴克禮PARK': '巴克禮PARK', '清景麟巴克禮': '清景麟巴克禮', 'MOMA17': 'MoMA17', 'MOMA15': 'MoMA15'}
# The rest of the East District: names must match in full
EAST = {n.upper(): n for n in ('宏福悅', '松之苑', '昕視界', '和宜仁和', '佳鋐首邑', '國泰磐耘', '貝森朵夫第10期', '皇鼎森琚', '大謙', '巷寓所', '郡騰吾與森', '松下幸之住',
                               '仁和琢白', '理白', '旭墅6', 'Sunny Life', 'IN-1', '聿川町', '郡騰慕光', '呈豐日日 33')}
EAST |= {'大璽': '惠丞大璽', '裕璽': '惠丞裕璽', '邰欣地堡70': '邰欣地堡70期', '僑昱SUNNY  LIFE': 'Sunny Life'}
# Annan District names around Jiufenzi must match in full, because several builders reuse short names there
JIUFEN = {n: n for n in ('湖映白', '悅讀耶魯', '一字寬', '一字得', '皇龍天韻', '海富深見', '太穩森居', '璞日', '河睦', '艾美館No.8', '永龍羅馬VA5', '臺邦悅河恬',
                         '臺邦悅河閑', '水律川', '水晴川', '水雲川', '佳展大景', '詠泉津', '山豐海富E+', '水岸青', 'THE LEHUO 樂活', '邰欣地堡67期', '邰欣地堡69期',
                         '邰欣地堡73期', '邰欣地堡79期', '邰欣地堡83期', '邰欣地堡88期', '邰欣地堡100期', '連建拾禹', '連建拾初', '淳境九份子', '淳仰律2', '薈萃居3',
                         '薈萃居6', '薈萃居7', '藏美輕井澤Ⅱ')}
JIUFEN |= {'?讀耶魯': '悅讀耶魯', '悦讀耶魯': '悅讀耶魯', '台邦悅河閑': '臺邦悅河閑', '永龍羅馬': '永龍羅馬VA5', '邰欣地堡100期 透天': '邰欣地堡100期', '幸福御守第5期': '幸福御守5期'}
JIUFEN = {k.upper(): v for k, v in JIUFEN.items()}
# The rest of the Annan District: names must match in full
ANNAN = {n: n for n in (
         '三富樂樂', '世界之心', '五十皇冠3', '佳佳園5', '佳展安和', '佳晟家慶', '佳晟家成', '佳晟家賀', '佳裕禾樂7', '佳順安順', '傑作NO.2', '北安公園', '南科悅揚', '吉全可樂', '宸家', '富裕人生18', '富豪雅築',
         '寬庭8期+', '小日子', '小王子5', '小王子8', '尚讚10', '尚讚7.8', '尚讚9', '左岸大邁2', '巴黎上品5', '巴黎上品6', '年年如意102期', '年年如意99期', '幾何學', '府都WE建築', '御見旺第', '悠仁貴殿',
         '戀家23期', '敘禾苑', '旺第好惠', '昕暉詠翠', '春福安安', '春福年年', '晨夏', '晶典十三', '暖暖地', '有名堂12', '梧址境', '植建築2', '植萃苑', '樂沐學東', '樂沐學東NO.2', '欣澄佳', '欣澄佳2',
         '歐香公園27期/紅典', '毅德園', '永勳仰沐', '清景麟美學', '澄埕', '登悅', '皆城.初森', '睦睦州南', '知藝築17', '硯青', '翡翠長盈NO.5', '臻幸福', '良勳101', '良勳圓周綠', '良勳森悅', '良勳甜也樂',
         '薈萃居5', '藏紅11和樂居', '藏美六本木', '蜜覓花園8', '謙福3', '迎家', '遠雄安南町', '遠雄藏萃', '金莎麗緻 NO.10', '金莎麗緻 NO.11', '長和墅', '雋邑12期', '香榭DC5', '鳴日理想')}
ANNAN |= {
         'SMILE': '贏嘉SMILE', '『翡翠森林』綠光區【美地莊園】': '翡翠森林綠光區', '佳順·寓安': '佳順寓安', '南科?揚': '南科悅揚', '南科卓越城': '南科悅揚', '吉全?囍': '吉全雙囍', '基宸。朵朵山': '基宸朵朵山',
         '多財多億二期': '多財多億2', '天生嬴家6': '天生贏家六', '好意園28': '好意園28期', '安之邑6': '安之邑六期', '尚讚7': '尚讚7.8', '希望\uf6e2翼': '希望翼', '樂沐學東No.2': '樂沐學東NO.2',
         '欣園堡No.7': '欣園堡NO.7', '歐香公園27': '歐香公園27期/紅典', '歐香公園27 /紅典': '歐香公園27期/紅典', '淵源': '良勳淵源', '砌韻': '嵩發砌韻', '紳鄰3．聚紳鄰': '朝陽聚紳鄰', '良勳森?': '良勳森悅'}
JIUFEN |= {k.upper(): v for k, v in ANNAN.items()}
ANNAN_STREETS = re.compile('.')
# Yongkang District: names must match in full
# Block numbers of the districts outside the old city, first and last
OUTER_BLOCKS = {'永康區': (6172, 8573), '仁德區': (8574, 9216), '歸仁區': (9217, 9626), '善化區': (9627, 10413), '新化區': (10414, 10722), '新市區': (10723, 11017), '安定區': (11018, 11321), '麻豆區': (11322, 11660), '佳里區': (11661, 12065), '新營區': (12066, 12698), '關廟區': (12699, 13045), '西港區': (13046, 13266), '七股區': (13267, 13403), '鹽水區': (13404, 13654), '柳營區': (13655, 13836), '學甲區': (13837, 14046), '下營區': (14047, 14336), '白河區': (14337, 14692), '後壁區': (14693, 14851), '將軍區': (14852, 15054), '玉井區': (15055, 15255)}
YONGKANG = {n: n for n in (
         '三發橋', '上宇LINK', '上富格', '上賦園', '上賦大苑', '伯捷HOKI', '佳晟家和', '佳晟家康', '佳順永康', '創兆恬覓', '勝利', '勝美AI', '呈豐日日18', '呈豐日日27', '呈豐日日28', '呈豐日日32',
         '和宜世界園', '和發幸福成', '國泰仰睦', '大聚', '安居樂業．永康富強', '家家富富2', '家建築', '富凰琢青', '富品邸3', '寓見南科', '恆鵬朗朗', '日晟恬恬', '昌益綠園', '昌益綠邸', '昕暉景寬', '昕願景',
         '春福平蒔舒活區', '春福平蒔都匯區', '春福淳青', '春福詠序', '春福開緒', '時代至上', '景禾雅3', '晴空樓5', '曜昇詠恆', '木津川', '未來馥', '森林寓', '樂禾屋', '櫻花南科之櫻', '欣園堡6期', '毅陽晶典12',
         '永安一方3', '永安一方5', '永心', '瑞築序', '璽泰泰美2', '白琚', '皇龍天品', '皇龍天晴', '睦里白2期', '睦里白3期', '祥閤Ⅷ', '綠海都心', '聯上康橋', '聯上豐實', '臺邦永保安康', '臻好閤Ⅲ', '連建安什',
         '逸品', '遠雄山禾', '遠雄東御苑', '遠雄綠禾', '邰欣地堡89期', '邰欣地堡90期', '鄉景康品', '鄰語堂5期', '鎮漢俬藏', '陶喜琢悅', '青石居2', '青石居3', '高第永康城品')}
YONGKANG |= {
         '三登上漾': '三登上漾大樓', '上河堤3': '上河堤3、5', '上河堤5': '上河堤3、5', '佳晟家安': '家安', '優學11期': '優學11A區', '光這?': '光這裏', '創兆甜覓': '創兆恬覓', '大聚B2-6F': '大聚',
         '寶豐庭1': '寶豐庭一期', '寶豐庭2': '寶豐庭二期', '日初': '昕暉日初大樓', '日晟恬恬2': '日晟恬恬', '深耕八期': '深耕8', '璞作': '樺成璞作', '祥閤VIII': '祥閤Ⅷ', '禾震SUPER3': '禾震四維SUPER3',
         '築城生活NO.3': '築城3', '築城生活No.3': '築城3'}
YONGKANG = {k.upper(): v for k, v in YONGKANG.items()}
YONGKANG_STREETS = re.compile('.')
# Rende District: names must match in full
RENDE = {n: n for n in (
         '上好里', '九硯寶硯', '佳晟家仁', '入靜南北', '加賀屋2', '加賀屋3', '加賀屋5期', '加賀屋6期', '台南國際城', '吉屋馥寓', '吾寓二', '吾映良品18', '呈豐日日22', '呈豐日日31期', '呈豐日日36', '呈豐日日37',
         '和謙', '好事House3', '宗大青田', '川邊澄', '德善101', '新東琚', '昕悅東城', '春天華廈NO.11', '春宜NO.6', '春福莫內161', '春風NO.5', '春風華廈NO.6', '東都綠學', '東門CASA', '森LaVie',
         '森NEX-伊水', '森Villa', '森樂章', '森美好', '植上東門', '樂成家', '歐香堡42期(華廈NO.1)', '歐香堡42期(華廈NO.2)', '歐香堡43期(別墅NO.1)', '歐香堡43期(別墅NO.2)', '白里織上', '白里織上2期',
         '經典佳2', '聚作一期', '薪厝5', '謙謙2', '逸品居NO.2', '鄰語堂3期', '閑築居5', '閑築居6', '陞發秀泰', '雙城匯', '香榭DC 3', '高第禾禾')}
RENDE |= {
         '+樂芙': '十樂芙', '墨飛白~2': '墨飛白2', '大好1.': '大好1', '宗大青田-別墅': '宗大青田', '聚作': '聚作一期'}
RENDE = {k.upper(): v for k, v in RENDE.items()}
RENDE_STREETS = re.compile('.')
# Gueiren District: names must match in full
GUEIREN = {n: n for n in (
         'MoMA12築日', 'MoMA18', '人見人愛2', '佳展大展', '佳順大富', '佳順大順', '侘居7', '初居3', '喜硯', '喜硯2', '喜硯3', '坐忘林', '夏川7期', '天下歸仁2-華屋有樂事7', '安庭灣', '安建築3',
         '年高吉第1', '府居柏金', '文化美墅', '春宜NO.3', '春宜NO.5', '春福天綻', '春福天蒔', '晶悅合一', '梧御2', '歸仁之星', '歸仁小時光9', '泳鑫NO.1', '清景麟公園墅', '熊大心NO.2', '熊大心NO.3',
         '璽硯13', '華屋有樂事8', '達麗世界仁', '遠丞青庭', '遠雄明日讚', '金色風采NO.13')}
GUEIREN |= {
         '和紘大景?': '和紘大景閲', '居閑五 X-HAUS': '居閑5X-Haus', '幸福時光NO.5': '幸福時光5', '幸福時光No.5': '幸福時光5', '得意人生第13期': '得意人生13期', '春天NO.9': '春天華廈NO.9',
         '春福天?': '春福天駅', '晶悅首發': '晶悅合一', '有樂事6': '天下歸仁', '漁上游7 ·歸心市見': '漁上游7', '漁上游7．歸心市見': '漁上游7', '皇邑': '歸仁皇邑', '華屋-有樂事8': '華屋有樂事8',
         '遠承青庭': '遠丞青庭', '里仁': '展泓里仁', '高鐵ONE': '和紘高鐵ONE'}
GUEIREN = {k.upper(): v for k, v in GUEIREN.items()}
GUEIREN_STREETS = re.compile('.')
# Shanhua District: names must match in full
SHANHUA = {n: n for n in (
         'Field Life S棟', '上禾2', '享樂家', '佳佳園', '佳鋐科匯', '儷城欣欣6', '南科之心6', '南科寶石捷', '南科席揚A區', '南科席揚B區', '南科席揚C區', '南科怡華悅', '君邦逸品', '和紘善美', '善化金星',
         '城之芯', '大任之耀', '天天開心3', '太子雍越', '奇詮齊全2', '宇成植在', '宇成植感', '宇成真', '宇晨植得', '安慶時尚', '安盛首善', '居賢林園', '岳府NO.6雪樹公寓', '岳府NO.7雪樹公寓', '市心金鑽', '常慶天目',
         '德和擇善', '恆鵬陽光四季', '我的家21', '承安永平7', '方澄市7', '明日新城安', '曉幸運', '朋緯不二3', '未來館5', '桂田磐古2', '森億居NO.3', '植風景', '樂居易2', '樂樂南科', '沅恆拾玥', '沅恆首哲',
         '沅陞拾美莊園', '沅陞拾萃莊園', '淳真年代2', '淳真年代5', '淳真年代6', '淳真年代I', '湖畔寶石捷', '真工會館2', '筑美麗3', '興華苑', '茴香3', '萊茵河', '蒔青風', '誠銳幸福配方', '謙大華', '豐昱沐合',
         '連建苒苒', '鄉景善品', '鄉景尚品', '鄉景御品', '鄉景森品', '鄉景馨品', '鄉景麗品', '閤冠晶硯', '閤冠晶綻', '陞發icon', '雅泰極品NO.9', '靖禾建設 家多美2期')}
SHANHUA |= {
         '元邦Mega+': '南科怡華悅', '光年?新美世代': '光年.新美世代', '居閑6 S-HAUS 星寓所': '居閑6 S-HAUS星寓所', '我的家21系列': '我的家21', '拾翠莊園': '沅陞拾萃莊園', '春福．一遇': '春福一遇',
         '桂田磐古': '桂田磐古一期', '森億居 NO.3': '森億居NO.3', '瀚霖田田': '田田牛庄', '皇邑': '台易皇邑', '築好運': '真祥家11A區', '美麗·南科': '真祥家11B區', '良茂合心城-合美館': '良茂合心城合美館',
         '良茂合心城-心美館': '良茂合心城心美館', '雙璽': '謙大華', '齊全1': '齊全B棟'}
SHANHUA = {k.upper(): v for k, v in SHANHUA.items()}
SHANHUA_STREETS = re.compile('.')
# Xinhua District: names must match in full
XINHUA = {n: n for n in (
         '南霸天高科技智慧園區', '天闊', '宜悅', '富凰3.0', '居易白', '新化首席', '東拾麗緻15', '永鄰6', '白樓2璞域', '白樓3璞墅', '聽心苑', '聽心苑2', '蒔暙', '長築白樓1', '順利騰峰')}
XINHUA |= {
         '協奏曲2期': '協奏曲2', '協奏曲3期': '協奏曲3華廈區', '尚暘天?': '尚暘天', '市心city': '市心CITY', '恬恬3': '日晟恬恬III', '皇邑': '皇邑（新化）華廈區'}
XINHUA = {k.upper(): v for k, v in XINHUA.items()}
XINHUA_STREETS = re.compile('.')
# Xinshi District: names must match in full
XINSHI = {n: n for n in (
         '三登耘境', '世界南科A', '世界南科B', '信義新桂', '力漢戀家21期', '南科一號院3', '南科一號院V', '南科之心5', '南科富境', '天天開心2', '好墅席第一期', '宗大敘山', '富築馨苑', '常辰和邑', '德和大邁23',
         '承安永平8', '新語院', '曦湖', '森友薈', '樂森活', '澄田上品硯', '煌聖．大鉅', '煌聖．森友旭', '煌聖．迎曦', '真祥家3', '真祥家5', '真祥家6', '真祥家7', '真祥家9', '綜宏新市興', '謙福', '貝森朵夫12',
         '貝森朵夫第11期', '邰欣地堡60期', '邰欣地堡65期', '邰欣地堡77期', '邰欣地堡96期', '鄉景翰林苑', '鄉景臻品', '鄉景虹品', '鄉景誠品', '高第璞璞', '高第璞璞+', '高第璞璞2')}
XINSHI |= {
         '?拾睦': '叁拾睦', '心程市': '真祥家9', '新市-皇邑': '新市皇邑', '森．鄰': '森·鄰大樓社區', '社內巷親': '常辰和邑'}
XINSHI = {k.upper(): v for k, v in XINSHI.items()}
XINSHI_STREETS = re.compile('.')
# Anding District: names must match in full
ANDING = {n: n for n in (
         '32泊', '五十皇冠6', '京硯', '卓悅No7', '南科心集', '南科日和', '南科綻', '南科闊朗朗', '呈豐日日35', '大堂富域', '大麗Ai.1', '安定小時光8', '山水居', '帝邦雲品', '幸福IDO', '明日計畫',
         '橫川家之戀3', '皇寶NO.7', '真合邑8', '築東京', '美麗公主', '芳扉扉', '逸墅家11', '邰欣地堡91期', '邰欣地堡92期', '邰欣地堡98期', '青天波', '首奕松濤3期', '高第禾禾2')}
ANDING |= {
         '宜田頤恬(宜田宜居10)': '宜田頤恬', '宜田頤恬(頤恬宜居10)': '宜田頤恬', '展泓?敦旭': '展泓敦旭透天區', '幸福一百第13期': '幸福100第13期', '拾得3': '拾得3期', '日初莊園-春曉': '日初莊園春曉',
         '日初莊園-晨曦': '日初莊園晨曦', '日初莊園-朝露': '日初莊園朝露', '日初莊園Ⅲ-春曉': '日初莊園春曉', '橫川家之戀': '橫川家之戀1', '萊茵河第3期': '萊茵河3', '貝森朵夫第9期': '貝森朵夫九',
         '陶喜LIHO5': '陶喜LiHO5', '陶喜LiHo5': '陶喜LiHO5'}
ANDING = {k.upper(): v for k, v in ANDING.items()}
ANDING_STREETS = re.compile('.')
# Madou District: names must match in full
MADOU = {n: n for n in (
         '一方境', '中正美學', '人文私坊12期', '仁喬知見', '佳馨家園', '傳家堡8', '匯通天下3期', '吉億擁恆3', '吉億擁恆5', '品學苑3', '如意2', '心欣怡園', '春日朗', '春日朗2', '昶瓏織心', '梧址境2', '森活城堡',
         '清境莊園5', '福川岩庭', '福川良野3期', '綠品苑', '臺邦優悅', '莘學綠', '藏鑽NO.9', '誠銳大謙', '諧作悅2', '赫里翁', '逸墅家8-1', '金艷富邸12', '院無圍2', '陶喜悠朵', '雋築2', '雋築3')}
MADOU |= {
         '12平均律': '十二平均律', '交響悅': '交響悅大樓', '品學苑3(A區)': '品學苑3', '富宇成佳': '佳定富宇成佳', '樂沐MOM豆': '樂沐麻豆', '滿築': '滿築（客子寮600～637號）', '綠品苑2': '麻豆蒔上',
         '美夢成真NO.2': '美夢成真H棟', '諧作悅': '諧作悅大樓', '逸墅家八期': '逸墅家8', '麻豆.讚': '麻豆讚'}
MADOU = {k.upper(): v for k, v in MADOU.items()}
MADOU_STREETS = re.compile('.')
# Jiali District: names must match in full
JIALI = {n: n for n in (
         '公園帝寶', '吾映良品19', '吾映良品20', '大京藏五期', '家多美8期', '家薪3', '家薪7', '家薪8', '家薪9', '家裡興2期', '常鼎家圓2', '幸福成家II', '快捷市', '慕光里', '慕光里2', '承安永平9',
         '捷築鮮登6', '新新深晴', '日光小鎮3', '璞真3', '百阜囍樂10', '百阜囍樂11', '聿川沐夏', '花巷草弄No.36', '菲墨里2', '誠銳勝利', '誠銳天玥', '誠銳天籟', '誠銳天藝', '誠銳華美', '逸墅家七期', '首賦九期',
         '鴻誠禾睦')}
JIALI |= {
         '佳佳園2': '佳佳園二期', '佳佳園3': '佳佳園三期', '佳禮秀墅': '陞發國際佳禮秀墅', '力璞寓2': '力璞寓二期', '大京藏3期': '大京藏三期', '安心佳': '安新家1', '安新家': '安新家1', '拾光 I': '拾光一期',
         '拾光Ι': '拾光一期', '昶瓏織己': '織己', '森境2': '森境二期', '森境3': '森境三期', '皇睿': '皇睿1期', '真合邑6': '真合邑六期', '禾年寺山文野': '寺山文野', '臻成佳': '佳定臻成佳', '菲墨里': '菲墨里I'}
JIALI = {k.upper(): v for k, v in JIALI.items()}
JIALI_STREETS = re.compile('.')
# Xinying District: names must match in full
XINYING = {n: n for n in (
         '三代墅NO.16', '京站', '國圖好境', '大禾', '富豪五', '尚義峰碩2', '尚義峰碩5', '尚義峰碩6', '心迎風彩2', '新宿', '新東皇邸26期', '春禹青沐', '林森薈', '林森薈2', '林森薈3', '森億居NO.2',
         '清景麟長勝', '理想新東', '瑧邸ONE', '站前創世紀', '藏春', '賀守宅No.6', '賀守宅No.7', '鑫苑二期', '雋築', '雲想NO.6', '非凡原墅30', '頂寶NO.1', '麗晶PARK', '鼎立新東32期')}
XINYING |= {
         '?向2-蔚城': '站前鑽', '?巷2-蔚城': '站前鑽', '?巷2蔚城': '站前鑽', '京東館2期': '京東館', '京東館一期': '京東一墅', '京東館二期': '京東館', '佳展 ? 大新': '佳展大新', '佳順 ? 大悅': '佳順大悅',
         '囍?5': '囍喆5', '囍?6': '囍喆6', '尚義峰碩': '峰碩', '新東皇邸25期': '同濟皇邸', '春虹.峇里': '春虹．峇里', '裕田三': '裕田三期', '裕田二': '裕田二期', '隋唐金華.3': '隋唐金華3',
         '雙禧園第26期': '雙禧園26期', '雙禧園第26期A區': '雙禧園26期'}
XINYING = {k.upper(): v for k, v in XINYING.items()}
XINYING_STREETS = re.compile('.')
# Guanmiao District: names must match in full
GUANMIAO = {n: n for n in (
         '傳承22', '光建築3', '天陽大富3', '家家富富', '富凰大賦', '幸福之森', '幸福邸家', '心心相印7', '森億居NO.8', '森億居NO.9', '皇龍大砌', '皇龍捷士悅', '綠森活', '花現關廟', '荷碧墅', '鑫金鑽',
         '靜宜美墅')}
GUANMIAO |= {
         '天陽富築': '富築', '森億居NO.5': '森億居5', '氧森': '氧森（關廟）', '禾居3': '禾居3華廈', '綠園道3期': '綠園道3', '臺邦第一景I': '臺邦第一景透天區', '臺邦第一景II': '臺邦第一景'}
GUANMIAO = {k.upper(): v for k, v in GUANMIAO.items()}
GUANMIAO_STREETS = re.compile('.')
# Xigang District: names must match in full
XIGANG = {n: n for n in (
         'City Life', '大麗心恬', '宜田宜居11', '家薪', '富裕人生19', '帝邦L\'ART', '我的家27', '捷築鮮登NO.3', '晨夏2', '築夢家園12', '翡翠長盈NO.3', '舜暉御品9大營家2', '誠銳愛家', '誠銳美居',
         '辰御本是', '遠丞沁安', '金色風采NO.11', '開喜苑')}
XIGANG |= {
         '5福霖門6期—旭潗': '旭潗', '?贏': '双贏', '堡湖天下6': '堡湖天下NO.6', '堡湖天下7': '堡湖天下NO.7', '富築新院2': '富築新院2期', '我的家18': '我的家NO.18', '我的家20': '我的家NO.20',
         '為有巢西港西埔': '為有巢安吉閣樓透天區', '立吉利建設有限公司故鄉第7期': '立吉利故鄉7', '金艷富邸9': '金艷富邸NO.9'}
XIGANG = {k.upper(): v for k, v in XIGANG.items()}
XIGANG_STREETS = re.compile('.')
# Qigu District: names must match in full
QIGU = {n: n for n in (
         '家薪2', '為有巢七股玉成', '瑞士山莊第8期')}
QIGU |= {
}
QIGU = {k.upper(): v for k, v in QIGU.items()}
QIGU_STREETS = re.compile('.')
# Yanshui District: names must match in full
YANSHUI = {n: n for n in (
         '京品雅築NO.3', '初玥', '月津帝居', '水月里仁', '水立方')}
YANSHUI |= {
         '京品雅築 NO.3': '京品雅築NO.3', '仙盈大鎮 第二期': '仙盈大鎮2', '仙盈捷座': '仙盈大鎮', '水月里仁第二期': '水月里仁二期', '福砌': '適合苑2福砌', '鉑晶捷座': '仙盈大鎮'}
YANSHUI = {k.upper(): v for k, v in YANSHUI.items()}
YANSHUI_STREETS = re.compile('.')
# Liuying District: names must match in full
LIUYING = {n: n for n in (
         '京華風彩', '悠植居3', '悠植居5', '愛上巴洛克', '愛上巴洛克2', '愛上巴洛克3', '森美學系列22', '石部小路')}
LIUYING |= {
         '森美學系列20': '森美學NO.20', '樂沐NEW贏': '樂沐New贏'}
LIUYING = {k.upper(): v for k, v in LIUYING.items()}
LIUYING_STREETS = re.compile('.')
# Xuejia District: names must match in full
XUEJIA = {n: n for n in (
         '常鼎家圓', '杉禾苑', '欣學苑', '真綻', '花巷草弄NO.38', '見築想想', '見築想想Ⅱ')}
XUEJIA |= {
         '印象米蘭No.10': '印象米蘭10', '合室。合適': '合室合適', '寬薪園10': '寬薪園NO10', '寬薪園9': '寬薪園9期', '年年如意第94期': '年年如意94期', '松景園第六期': '松景園6', '樂沐學學No.1': '樂沐學學',
         '樂沐學學No.2': '樂沐學學2', '花巷草弄 NO.31': '花巷草弄NO31', '花巷草弄NO.31': '花巷草弄NO31', '花巷草弄NO.33': '花巷草弄33', '花巷草弄No.33': '花巷草弄33', '花巷草弄No.35': '花巷草弄35',
         '鑫 苑3期': '鑫苑3', '鑫 苑三期': '鑫苑3', '鑫苑3期': '鑫苑3', '鑫苑三期': '鑫苑3'}
XUEJIA = {k.upper(): v for k, v in XUEJIA.items()}
XUEJIA_STREETS = re.compile('.')
# Xiaying District: names must match in full
XIAYING = {n: n for n in (
         '公園伯爵23', '怡華好美', '琢韻', '美夢成真10期', '美夢成真9期')}
XIAYING |= {
         '馨園系列': '六鑫馨園NO5'}
XIAYING = {k.upper(): v for k, v in XIAYING.items()}
XIAYING_STREETS = re.compile('.')
# Baihe District: names must match in full
BAIHE = {n: n for n in (
         '廣晟森白舍', '白河藏鑽', '荷樂', '荷豐')}
BAIHE |= {
         '冠辰：喜得三期': '冠辰喜得3', '白河金旺角-漢諾': '白河金旺角', '白河金旺角-積運': '白河金旺角'}
BAIHE = {k.upper(): v for k, v in BAIHE.items()}
BAIHE_STREETS = re.compile('.')
# Houbi District: names must match in full
HOUBI = {n: n for n in (
         '富上城', '樂活居', '領袖.17')}
HOUBI |= {
         '?拾光': '後壁 188 號之 2～11', '梠鑫天地N0.2': '梠鑫天地 NO.2', '梠鑫天地NO.2': '梠鑫天地 NO.2', '樂活居B區': '樂活居二期', '綠悠境': '岡田綠悠境', '陽光米蘭七-境寬': '陽光米蘭7-境寬'}
HOUBI = {k.upper(): v for k, v in HOUBI.items()}
HOUBI_STREETS = re.compile('.')
# Jiangjun District: names must match in full
JIANGJUN = {n: n for n in (
         '禎享家3', '禎藏5', '臺邦秘境', '西湖十六')}
JIANGJUN |= {
}
JIANGJUN = {k.upper(): v for k, v in JIANGJUN.items()}
JIANGJUN_STREETS = re.compile('.')
# Yujing District: names must match in full
YUJING = {n: n for n in (
         '愛上遇景', '森山景', '玉井帝寶', '玉璽天下')}
YUJING |= {
         '天外天': '怡華天外天', '天外天5期': '天外天-NO.5日恬', '愛上遇景5': '愛上遇景', '玉璽天下2-璽福': '惜福', '玉璽天下2璽福': '惜福'}
YUJING = {k.upper(): v for k, v in YUJING.items()}
YUJING_STREETS = re.compile('.')
# North District: names must match in full
NORTH = {n.upper(): n for n in ('遠雄北府苑', '藏美表參道', '遠雄新源邸', '西門大院', '國泰原美', 'ONE G+', '好意園26期', '富玉聚', '允將花園城市', '允將海安', '欣府城-進士樓',
                                '欣府城-一品樓', '晴川', '佳鋐郡', '華苑舞', '席揚琉白', '富煜拾美', '日東昇成美', '城之樹', '成大之森', '成大市', '建築家Premium7')}
NORTH |= {'永龍V&A3 成大寶仁': '成大寶仁', '林森苑': '百慶林森苑', '欣府城-君子樓': '欣府城君子樓', '欣府城君子樓': '欣府城君子樓'}
NORTH_STREETS = re.compile('.')
# Anping District: names must match in full. One site was sold as 第五大道, then as 市政大道
ANPING = {n.upper(): n for n in ('愛琴海', '聯上海棠', '水星光', '元翰門', 'UNi PARK', '佳鋐謙邑', '市政阿曼', '春福御邸', '昕都心', '育平居', '誠美拾光', '敦煌DAC', '百岳雪樹', '居佳', '建築家2046',
                                 '連建沐白', '安平鵀', '祥閤9', '安居樂業', '大隆風範10', '大隆風範 13', '尚暘天閤', '府都MARU 1', '華平深見')}
ANPING |= {'市政大道': '市政大道（第五大道）', '第五大道': '市政大道（第五大道）', '潤隆鉑?': '潤隆鉑悅', '潤隆鉑悅': '潤隆鉑悅', '國泰文府硯': '文府硯', '梅菲爾': '梅菲爾大樓',
           '佳展大方': '佳展大方大樓', '承學WE': '承學We', '里安6': '里安', '卓悅NO.6': '卓悅NO.6 E區', '儷城欣欣2': '儷城欣欣3'}
# West Central District: names must match in full
WEST = {n.upper(): n for n in ('世界湖美麗', '遠雄頂美', '湖美頂美', '湖美藝朗', '新上佳年華', '湁韻', '青天UI', '青森苑', '湖美帝璟', '艾美御之苑', '三發 DIAMOND ONE',
                               '百慶擎川', '琉星', '遠雄蘊合')}
WEST |= {'湖美?峰': '湖美画峰', '湖美画峰': '湖美画峰', '純在海安': '純在．海安', '純在．海安': '純在．海安'}
WEST_STREETS = re.compile('.')
# South District: names must match in full
SOUTH = {n.upper(): n for n in ('南灣之星', '世界好美麗', 'MIHO', '太穩森活', '千代田', '福灣寬庭6', '福灣寬庭7', '福灣寬庭8', '福灣寬庭9', '福灣寬庭11', '福灣寬庭12', '福灣寬庭13',
                                '邰欣地堡86期', '聯慧晶鑽', '文南院')}
SOUTH |= {'大同尚院': '太穩森活', '城意': '佳鋐城意大樓', '城心': '佳鋐城心大樓', 'CASA': 'CASA大樓', '森自然': '森自然大樓', '森安邦': '森安邦大樓', '敦煌．時坴': '敦煌時坴',
          '品泓。和砌': '品泓和砌', '品泓。和砌二期': '品泓和砌二期'}
SOUTH_STREETS = re.compile('.')
ANPING_STREETS = re.compile('.')
# Finished communities in Huweiliao, Jiufenzi, Anping, the North, East, South and West Central Districts, told apart by house number and completion date
with open(os.path.join(ROOT, 'data', 'communities.json'), encoding='utf-8') as f:
    COMMUNITIES = json.load(f)
# Communities of the wider districts list their house numbers one by one ('doors') instead of a pattern
DOORS = collections.defaultdict(list)
for _name, _c in COMMUNITIES.items():
    for _street, _numbers in _c.get('doors', {}).items():
        for _n in _numbers.split():
            DOORS[_street + _n].append(_name)
PATTERNS = {n: re.compile(c['address']) for n, c in COMMUNITIES.items() if 'address' in c}
# House number -> residential block, by position in blockNames (huwei.js, jiufen.js, zhengzi.js, anping.js, barclay.js, east.js, west.js, north.js, south.js, coast.js, annan.js, yongkang.js, rende.js, gueiren.js, shanhua.js, xinhua.js, xinshi.js, anding.js, madou.js, jiali.js, xinying.js, guanmiao.js, xigang.js, qigu.js, yanshui.js, liuying.js, xuejia.js, xiaying.js, baihe.js, houbi.js, jiangjun.js, yujing.js)
with open(os.path.join(ROOT, 'data', 'blocks.json'), encoding='utf-8') as f:
    BLOCKS = {street + n: int(i) for street, groups in json.load(f).items() for i, numbers in groups.items() for n in numbers.split()}
NARROW = str.maketrans('０１２３４５６７８９－', '0123456789-')
FIELDS = ['來源', '檔別', '交易標的', '土地位置建物門牌', '土地移轉總面積平方公尺', '交易年月日', '移轉層次', '總樓層數', '建築完成年月',
          '建物移轉總面積平方公尺', '總價元', '單價元平方公尺', '車位移轉總面積平方公尺', '備註', '編號', '建案名稱', '棟及號', '解約情形',
          '建物型態', '建物現況格局-房', '建物現況格局-廳', '建物現況格局-衛', '車位總價元']
PLACE = re.compile('平實|後甲三街')
DIGITS = '零一二三四五六七八九'


def ordinal(n):
    """17 as in the street name 十七街"""
    tens, ones = divmod(n, 10)
    return (DIGITS[tens] if tens > 1 else '') + ('十' if tens else '') + (DIGITS[ones] if ones or not tens else '')


def short_address(text):
    text = text.translate(NARROW).replace(' ', '')
    if re.match('[臺台]南市(北|安平|中西|南)區', text):
        # Village and neighbourhood are dropped, and the section number is written out
        text = re.sub('^[^路街巷段號]{1,3}里(?:[0-9一二三四五六七八九十]+鄰)?', '', re.sub('^[臺台]南市(?:(?:北區)+|(?:安平區)+|(?:中西區)+|(?:南區)+(?:東區)?)', '', text))
        # The official spelling of a street that the files write in several ways
        text = re.sub('[鹽?\ue69c]埕路', '塩埕路', text)
        text = re.sub('[?\ue1c5效]忠街', '効忠街', text).replace('光洲', '光州')
        text = re.sub(r'(建平|育平|永華|健康|光州|州平|世平)(\d\d?)街', lambda m: m[1] + ordinal(int(m[2])) + '街', text)
        # A private-use character stands for 建 in some rows
        text = text.replace('\ued4c平', '建平')
        text = re.sub(r'(路|街)(\d)段', lambda m: m[1] + DIGITS[int(m[2])] + '段', text)
    if re.match('[臺台]南市安南區', text):
        text = re.sub('^[^路街巷段號]{1,3}里(?:[0-9一二三四五六七八九十]+鄰)?', '', re.sub('^[臺台]南市(?:安南區)+', '', text))
        text = re.sub('^[鹽盐?\ue69c]田路', '塩田路', re.sub('^[鹽?\ue69c]安路', '塩安路', re.sub('^\ue9a2安', '鎮安', text)))
        text = re.sub(r'^([^路街巷段號0-9]{2,3})(\d{1,2})(街|路)', lambda m: m[1] + ordinal(int(m[2])) + m[3], text)
        text = re.sub(r'(路|街)(\d)段', lambda m: m[1] + DIGITS[int(m[2])] + '段', text)
    if re.match('[臺台]南市永康區', text):
        text = re.sub('^[^路街巷段號]{1,3}里(?:[0-9一二三四五六七八九十]+鄰)?', '', re.sub('^[臺台]南市(?:永康區)+', '', text))
        text = re.sub('^[^路街巷段號]*?[0-9]+鄰', '', text)
        text = re.sub('^[鹽盐?\ue69c](?=[行洲忠信])', '塩', text).replace('南臺街', '南台街')
        text = re.sub(r'^([^路街巷段號0-9]{2,3})(\d{1,2})(街|路)', lambda m: m[1] + ordinal(int(m[2])) + m[3], text)
        text = re.sub(r'(路|街)(\d)段', lambda m: m[1] + DIGITS[int(m[2])] + '段', text)
    if re.match('[臺台]南市仁德區', text):
        # Some rows repeat the district or name the neighbouring one, and villages were 村 before 2010
        text = re.sub('^(?:[臺台]南市|台南|仁德區|歸仁區)+', '', text)
        text = text.replace('\ueda0', '文')
        text = re.sub('^[^路街巷段號]{1,3}(?:里|(?<!新)村)(?:[0-9一二三四五六七八九十]+鄰)?', '', text)
        text = re.sub('^[^路街巷段號]*?[0-9]+鄰', '', text)
        text = re.sub('^仁愛街', '和愛街', text)
        text = re.sub(r'^([^路街巷段號0-9]{2,3})(\d{1,2})(街|路)', lambda m: m[1] + ordinal(int(m[2])) + m[3], text)
        text = re.sub(r'(路|街)(\d)段', lambda m: m[1] + DIGITS[int(m[2])] + '段', text)
    if re.match('[臺台]南市歸仁區', text):
        # Some rows repeat the district or name the neighbouring one, and villages were 村 before 2010
        text = re.sub('^(?:[臺台]南市|台南|歸仁區|仁德區|歸仁鄉|歸仁區)+', '', text)
        text = text.replace('\ueda0', '文')
        text = re.sub('^[^路街巷段號]{1,3}(?:里|(?<!新)村)(?:[0-9一二三四五六七八九十]+鄰)?', '', text)
        text = re.sub('^[^路街巷段號]*?[0-9]+鄰', '', text)
        text = re.sub(r'^([^路街巷段號0-9]{2,3})(\d{1,2})(街|路)', lambda m: m[1] + ordinal(int(m[2])) + m[3], text)
        text = re.sub(r'(路|街)(\d)段', lambda m: m[1] + DIGITS[int(m[2])] + '段', text)
    if re.match('[臺台]南市善化區', text):
        # Some rows repeat the district or name the neighbouring one, and villages were 村 before 2010
        text = re.sub('^(?:[臺台]南市|台南|善化區|善化鎮|善化區|新化區|新市區|新巿區)+', '', text)
        text = text.replace('\ueda0', '文')
        text = re.sub('^[^路街巷段號]{1,3}(?:里|(?<!新)村)(?:[0-9一二三四五六七八九十]+鄰)?', '', text)
        text = re.sub('^[^路街巷段號]*?[0-9]+鄰', '', text)
        text = re.sub(r'^([^路街巷段號0-9]{2,3})(\d{1,2})(街|路)', lambda m: m[1] + ordinal(int(m[2])) + m[3], text)
        text = re.sub(r'(路|街)(\d)段', lambda m: m[1] + DIGITS[int(m[2])] + '段', text)
    if re.match('[臺台]南市新化區', text):
        # Some rows repeat the district or name the neighbouring one, and villages were 村 before 2010
        text = re.sub('^(?:[臺台]南市|台南|新化區|善化鎮|善化區|新化鎮|新化區|新市區|新巿區)+', '', text)
        text = text.replace('\ueda0', '文')
        text = re.sub('^[^路街巷段號]{1,3}(?:里|(?<!新)村)(?:[0-9一二三四五六七八九十]+鄰)?', '', text)
        text = re.sub('^[^路街巷段號]*?[0-9]+鄰', '', text)
        text = re.sub('^(?:\\(那\\)|[?]z?|\ue122|那)拔林路?', '那拔林', text)
        text = re.sub('^(頂山|竹子)[?\ue0a7脚腳]*~?路?(?=[0-9])', '\\1腳', text)
        text = re.sub('^新和[?\ue22b庒庄]+', '新和庄', text).replace('茄苳坑', '茄冬坑')
        text = re.sub(r'^([^路街巷段號0-9]{2,3})(\d{1,2})(街|路)', lambda m: m[1] + ordinal(int(m[2])) + m[3], text)
        text = re.sub(r'(路|街)(\d)段', lambda m: m[1] + DIGITS[int(m[2])] + '段', text)
    if re.match('[臺台]南市新市區', text):
        # Some rows repeat the district or name the neighbouring one, and villages were 村 before 2010
        text = re.sub('^(?:[臺台]南市|台南|新市區|善化鎮|善化區|新化鎮|新化區|新市區|新巿區)+', '', text)
        text=text.replace('\uf40d','社').replace('豊','豐')
        text = re.sub('^[^路街巷段號]{1,3}(?:里|(?<!新)村)(?:[0-9一二三四五六七八九十]+鄰)?', '', text)
        text = re.sub('^[^路街巷段號]*?[0-9]+鄰', '', text)
        text=re.sub('^(大社|豐華|大營|豐榮|三舍|永就|潭頂|大洲|社內|崙頂)路(?=[0-9])',r'\1',text)
        text = re.sub(r'^([^路街巷段號0-9]{2,3})(\d{1,2})(街|路)', lambda m: m[1] + ordinal(int(m[2])) + m[3], text)
        text = re.sub(r'(路|街)(\d)段', lambda m: m[1] + DIGITS[int(m[2])] + '段', text)
    if re.match('[臺台]南市安定區', text):
        # Some rows repeat the district or name the neighbouring one, and villages were 村 before 2010
        text = re.sub('^(?:[臺台]南市|台南|安定區|善化鎮|善化區|新化鎮|新化區|新市區|新巿區)+', '', text)
        text = re.sub(r'^中榮段(?=許中營)', '', text)
        text = re.sub('^[^路街巷段號]{1,3}(?:里|(?<!新)村)(?:[0-9一二三四五六七八九十]+鄰)?', '', text)
        text = re.sub('^[^路街巷段號]*?[0-9]+鄰', '', text)
        text = re.sub(r'^新吉路(?=新吉)', '', text)
        text = re.sub(r'^(港口|新吉|蘇厝|海寮|管寮|中崙)路(?=\d)', r'\1', text)
        text = re.sub(r'^新吉56(1\d\d)號', r'新吉56之\1號', text)
        text = re.sub(r'^([^路街巷段號0-9]{2,3})(\d{1,2})(街|路)', lambda m: m[1] + ordinal(int(m[2])) + m[3], text)
        text = re.sub(r'(路|街)(\d)段', lambda m: m[1] + DIGITS[int(m[2])] + '段', text)
    if re.match('[臺台]南市麻豆區', text):
        # Some rows repeat the district or name the neighbouring one, and villages were 村 before 2010
        text = re.sub('^(?:[臺台]南市|台南|麻豆區|善化鎮|善化區|新化鎮|新化區|新市區|新巿區)+', '', text)
        text = re.sub(r'^巷口里(?:\d+鄰)?(?=\D)', '', text)
        text = re.sub('^[^路街巷段號]{1,3}(?:里|(?<!新)村)(?:[0-9一二三四五六七八九十]+鄰)?', '', text)
        text = re.sub('^[^路街巷段號]*?[0-9]+鄰', '', text)
        text = re.sub(r'^麻豆鎮?(?=民生路)', '', text)
        text = re.sub(r'(?<=\D)\d+鄰(?=\d)', '', text)
        text = re.sub(r'^寮子(?:廍|部|[?\ue000-\uf8ff]+)?\s*(?=\d)', '寮子廍', text)
        text = re.sub(r'^大山(?:腳|脚|[?~\ue000-\uf8ff]+)(?=\d)', '大山脚', text)
        text = re.sub(r'^[關関?\ue000-\uf8ff]帝[廟庙?\ue000-\uf8ff]{1,2}(?=\d)', '関帝庙', text)
        text = re.sub(r'^[^路街]?[^路街]?祖[廟庙?\ue000-\uf8ff](?=\d)', '尫祖庙', text)
        text = re.sub(r'^[?部廍\ue000-\uf8ff]地(?=\d)', '廍地', text)
        text = re.sub(r'^\ue488子寮', '葱子寮', text)
        text = re.sub(r'^\uf44c子林', '苓子林', text)
        text = re.sub(r'^東溪州', '東溪洲', text)
        text = re.sub(r'^溝仔墘', '溝子墘', text)
        text = re.sub(r'^忠孝街31巷', '忠孝路31巷', text)
        text = re.sub(r'^建南一街11鄰34巷', '建南一街34巷', text)
        text = re.sub(r'^([^路街巷段號0-9]{2,3})(\d{1,2})(街|路)', lambda m: m[1] + ordinal(int(m[2])) + m[3], text)
        text = re.sub(r'(路|街)(\d)段', lambda m: m[1] + DIGITS[int(m[2])] + '段', text)
    if re.match('[臺台]南市佳里區', text):
        # Some rows repeat the district or name the neighbouring one, and villages were 村 before 2010
        text = re.sub('^(?:[臺台]南市|台南|佳里區|善化鎮|善化區|新化鎮|新化區|新市區|新巿區)+', '', text)
        text = text.translate({0xe9a2:'鎮',0xebd7:'祥',0xee04:'育',0xedc6:'延',0xe9c6:'芉'})
        text = re.sub('^[^路街巷段號]{1,3}(?:里|(?<!新)村)(?:[0-9一二三四五六七八九十]+鄰)?', '', text)
        text = re.sub('^[^路街巷段號]*?[0-9]+鄰', '', text)
        text = re.sub(r'^興(?=\d)', '佳里興', text)
        text = re.sub(r'^(下|頂)[?？部廓\ue000](?=\d)', lambda m:m[1]+'廍', text)
        text = re.sub(r'^(?:下|頂)[ 　]+(?=\d)', lambda m:m[0][0]+'廍', text)
        text = re.sub(r'^萊[芊芉?？](?=寮)', '萊芉', text)
        text = re.sub(r'^建南(?=祥和)', '', text)
        text = text.replace('佳北咯','佳北路').replace('文化賂','文化路').replace('顏平路','延平路')
        text = re.sub(r'^([^路街巷段號0-9]{2,3})(\d{1,2})(街|路)', lambda m: m[1] + ordinal(int(m[2])) + m[3], text)
        text = re.sub(r'(路|街)(\d)段', lambda m: m[1] + DIGITS[int(m[2])] + '段', text)
    if re.match('[臺台]南市新營區', text):
        # Some rows repeat the district or name the neighbouring one, and villages were 村 before 2010
        text = re.sub('^(?:[臺台]南市|台南|新營區|善化鎮|善化區|新化鎮|新化區|新市區|新巿區)+', '', text)
        text=re.sub('^茄苳[^0-9]?(?=[0-9])','茄苳腳',text)
        text = re.sub('^[^路街巷段號]{1,3}(?:里|(?<!新)村)(?:[0-9一二三四五六七八九十]+鄰)?', '', text)
        text = re.sub('^[^路街巷段號]*?[0-9]+鄰', '', text)
        text=re.sub('[0-9]+鄰','',text)
        text=re.sub('^舊[^0-9](?=[0-9])','舊廍',text).replace('隋唐皆','隋唐街')
        text = re.sub(r'^([^路街巷段號0-9]{2,3})(\d{1,2})(街|路)', lambda m: m[1] + ordinal(int(m[2])) + m[3], text)
        text = re.sub(r'(路|街)(\d)段', lambda m: m[1] + DIGITS[int(m[2])] + '段', text)
    if re.match('[臺台]南市關廟區', text):
        # Some rows repeat the district or name the neighbouring one, and villages were 村 before 2010
        text = re.sub('^(?:[臺台]南市|台南|關廟區|善化鎮|善化區|新化鎮|新化區|新市區|新巿區)+', '', text)
        text = re.sub(r'^[\ue000-\uf8ff?](?=衡路)', '文', text)
        text = re.sub('^[^路街巷段號]{1,3}(?:里|(?<!新)村)(?:[0-9一二三四五六七八九十]+鄰)?', '', text)
        text = re.sub('^[^路街巷段號]*?[0-9]+鄰', '', text)
        text = re.sub(r'^長[\ue000-\uf8ff?](?=街135巷)', '長文', text)
        text = re.sub(r'^大仁街(212|218)(\d{1,2})(?=號)', r'大仁街\1之\2', text)
        text = re.sub(r'^([^路街巷段號0-9]{2,3})(\d{1,2})(街|路)', lambda m: m[1] + ordinal(int(m[2])) + m[3], text)
        text = re.sub(r'(路|街)(\d)段', lambda m: m[1] + DIGITS[int(m[2])] + '段', text)
    if re.match('[臺台]南市西港區', text):
        # Some rows repeat the district or name the neighbouring one, and villages were 村 before 2010
        text = re.sub('^(?:[臺台]南市|台南|西港區|善化鎮|善化區|新化鎮|新化區|新市區|新巿區)+', '', text)
        text = text.translate({0xeda0:'文'})
        text = re.sub('^[^路街巷段號]{1,3}(?:里|(?<!新)村)(?:[0-9一二三四五六七八九十]+鄰)?', '', text)
        text = re.sub('^[^路街巷段號]*?[0-9]+鄰', '', text)
        text = re.sub(r'^.?大[塭?\ue000-\uf8ff]寮(?=\d)', '大(塭)寮', text)
        text = re.sub(r'^(?:[?\ue000-\uf8ff檨]林里)?(?:\d+鄰)?(?:檨[仔子]|[?\ue000-\uf8ff]子)林(?=\d)', '(檨)子林', text)
        text = re.sub(r'^(?:[?\ue000-\uf8ff雙双])?張[?\ue000-\uf8ff廍](?=\d)', '双張廍', text)
        text = re.sub(r'^崛子頭', '堀子頭', text)
        text = re.sub(r'^西港鄉西港', '西港', text)
        text = re.sub(r'^進學(?=\d)', '進學街', text)
        text = re.sub(r'^大林(?=\d)', '大竹林', text)
        text = re.sub(r'^([^路街巷段號0-9]{2,3})(\d{1,2})(街|路)', lambda m: m[1] + ordinal(int(m[2])) + m[3], text)
        text = re.sub(r'(路|街)(\d)段', lambda m: m[1] + DIGITS[int(m[2])] + '段', text)
    if re.match('[臺台]南市七股區', text):
        # Some rows repeat the district or name the neighbouring one, and villages were 村 before 2010
        text = re.sub('^(?:[臺台]南市|台南|七股區|善化鎮|善化區|新化鎮|新化區|新市區|新巿區)+', '', text)
        text = re.sub(r'^臺潭', '台潭', text)
        text = re.sub('^[^路街巷段號]{1,3}(?:里|(?<!新)村)(?:[0-9一二三四五六七八九十]+鄰)?', '', text)
        text = re.sub('^[^路街巷段號]*?[0-9]+鄰', '', text)
        text = re.sub(r'^[?□\ue000-\uf8ff康糠]榔(?=\d)', '槺榔', text)
        text = re.sub(r'^(?:大埕里)?大[埕程](?=\d)', '大埕', text)
        text = re.sub(r'^[?鹽盐\ue000-\uf8ff]埕(?=\d)', '塩埕', text)
        text = re.sub(r'^(?:[^路街巷段號0-9]{1,3}[里村])(?=[^0-9])', '', text)
        text = re.sub(r'^([^路街巷段號0-9]{2,3})(\d{1,2})(街|路)', lambda m: m[1] + ordinal(int(m[2])) + m[3], text)
        text = re.sub(r'(路|街)(\d)段', lambda m: m[1] + DIGITS[int(m[2])] + '段', text)
    if re.match('[臺台]南市鹽水區', text):
        # Some rows repeat the district or name the neighbouring one, and villages were 村 before 2010
        text = re.sub('^(?:[臺台]南市|台南|鹽水區|善化鎮|善化區|新化鎮|新化區|新市區|新巿區)+', '', text)
        text=re.sub('[0-9]+鄰','',text)
        text = re.sub('^[^路街巷段號]{1,3}(?:里|(?<!新)村)(?:[0-9一二三四五六七八九十]+鄰)?', '', text)
        text = re.sub('^[^路街巷段號]*?[0-9]+鄰', '', text)
        text=re.sub('^(?:.水區)?(松子|竹子|樹子|蔦松|鳥松)(?:腳[?]?|[^0-9路脚])(?=[0-9])',r'\1脚',text).replace('鳥松脚','蔦松脚')
        text=re.sub('清[^0-9]路','清湶路',text)
        text=re.sub('^(?:[^0-9]頭港里)?[^0-9]頭港(?=[0-9])','坔頭港',text)
        text=re.sub('^.水區(?=西門路)','',text).replace('新岸里1-','新岸內1-').replace('溪洲寮','溪州寮')
        text=re.sub('^(松子脚(?:286|289)|義稠110|大莊25|坔頭港200|歡雅107|歡雅99|後寮42|舊營81)(?=[0-9]{1,2}(?:號|$))',r'\1-',text)
        text = re.sub(r'^([^路街巷段號0-9]{2,3})(\d{1,2})(街|路)', lambda m: m[1] + ordinal(int(m[2])) + m[3], text)
        text = re.sub(r'(路|街)(\d)段', lambda m: m[1] + DIGITS[int(m[2])] + '段', text)
    if re.match('[臺台]南市柳營區', text):
        # Some rows repeat the district or name the neighbouring one, and villages were 村 before 2010
        text = re.sub('^(?:[臺台]南市|台南|柳營區|善化鎮|善化區|新化鎮|新化區|新市區|新巿區)+', '', text)
        text=re.sub('(小|大)[^0-9路街里村]腿(?=[0-9])',r'\1脚腿',text)
        text = re.sub('^[^路街巷段號]{1,3}(?:里|(?<!新)村)(?:[0-9一二三四五六七八九十]+鄰)?', '', text)
        text = re.sub('^[^路街巷段號]*?[0-9]+鄰', '', text)
        text=re.sub('(山子|桶頭)[^0-9路街里村](?=[0-9])',r'\1脚',text)
        text=re.sub('^[^路街巷段號0-9]{2}[里村](?=小脚腿|大脚腿|山子脚|柳營[0-9])','',text)
        text=re.sub('^[^士進0-9]英街','育英街',text).replace('士銜接','士賢街')
        text=re.sub('^(?=537-1)','柳營',text)
        text=re.sub('^(小脚腿158)(?=[0-9]號)',r'\1-',text)
        text = re.sub(r'^([^路街巷段號0-9]{2,3})(\d{1,2})(街|路)', lambda m: m[1] + ordinal(int(m[2])) + m[3], text)
        text = re.sub(r'(路|街)(\d)段', lambda m: m[1] + DIGITS[int(m[2])] + '段', text)
    if re.match('[臺台]南市學甲區', text):
        # Some rows repeat the district or name the neighbouring one, and villages were 村 before 2010
        text = re.sub('^(?:[臺台]南市|台南|學甲區|善化鎮|善化區|新化鎮|新化區|新市區|新巿區)+', '', text)
        text = re.sub(r'公[\ue000-\uf8ff?館]路', '公舘路', text)
        text = re.sub('^[^路街巷段號]{1,3}(?:里|(?<!新)村)(?:[0-9一二三四五六七八九十]+鄰)?', '', text)
        text = re.sub('^[^路街巷段號]*?[0-9]+鄰', '', text)
        text = text.replace('美豊', '美豐')
        text = re.sub(r'^濟生路235(\d{1,2})(?=號)', r'濟生路235之\1', text)
        text = re.sub(r'^下溪洲1620(\d)(?=號)', r'下溪洲162之\1', text)
        text = re.sub(r'^信義路67(18)(?=號)', r'信義路67之\1', text)
        text = re.sub(r'^中學(?=16巷)', '中學路', text)
        text = re.sub(r'^1\.明宜里', '', text)
        text = re.sub(r'^和平路257，', '和平路257號', text)
        text = re.sub(r'^山寮58-10、', '山寮58之10號', text)
        text = re.sub(r'^和平(?=14號)', '和平路', text)
        text = re.sub(r'^八德街238號之2樓', '八德街238號2樓', text)
        text = re.sub(r'^([^路街巷段號0-9]{2,3})(\d{1,2})(街|路)', lambda m: m[1] + ordinal(int(m[2])) + m[3], text)
        text = re.sub(r'(路|街)(\d)段', lambda m: m[1] + DIGITS[int(m[2])] + '段', text)
    if re.match('[臺台]南市下營區', text):
        # Some rows repeat the district or name the neighbouring one, and villages were 村 before 2010
        text = re.sub('^(?:[臺台]南市|台南|下營區|善化鎮|善化區|新化鎮|新化區|新市區|新巿區)+', '', text)
        text = re.sub(r'^後街[里村](\d+鄰)?(?=\D)', '', text)
        text = re.sub('^[^路街巷段號]{1,3}(?:里|(?<!新)村)(?:[0-9一二三四五六七八九十]+鄰)?', '', text)
        text = re.sub('^[^路街巷段號]*?[0-9]+鄰', '', text)
        text = re.sub(r'^街(?=\d)', '仁里街', text)
        text = re.sub(r'^任南路(?=\d)', '仁南街', text)
        text = re.sub(r'^勝利路(?=25號)', '勝利街', text)
        text = re.sub(r'^自由街162、.*', '自由街162號', text)
        text = re.sub(r'^區(?=中庄子)', '', text)
        text = text.replace('大屯療', '大屯寮')
        text = re.sub(r'^47-1號$', '大屯寮47-1號', text)
        text = re.sub(r'^洲仔(?=42)', '洲子', text)
        text = re.sub(r'^607號', '中營607號', text)
        text = re.sub(r'^([^路街巷段號0-9]{2,3})(\d{1,2})(街|路)', lambda m: m[1] + ordinal(int(m[2])) + m[3], text)
        text = re.sub(r'(路|街)(\d)段', lambda m: m[1] + DIGITS[int(m[2])] + '段', text)
    if re.match('[臺台]南市白河區', text):
        # Some rows repeat the district or name the neighbouring one, and villages were 村 before 2010
        text = re.sub('^(?:[臺台]南市|台南|白河區|善化鎮|善化區|新化鎮|新化區|新市區|新巿區)+', '', text)
        text=re.sub('[0-9]+鄰','',text)
        text = re.sub('^[^路街巷段號]{1,3}(?:里|(?<!新)村)(?:[0-9一二三四五六七八九十]+鄰)?', '', text)
        text = re.sub('^[^路街巷段號]*?[0-9]+鄰', '', text)
        text=re.sub('^(康樂)街','康樂路',text)
        text=re.sub('^(開明|西安|新富|光明|自立|一心|建國)路',r'\1街',text)
        text=re.sub('^富民[富街](?=[0-9])','富民路',text)
        text=text.replace('海豊厝','海豐厝').replace('糞萁湖','糞箕湖').replace('竹子們','竹子門')
        text=re.sub('^山子[^0-9路街里村](?=[0-9])','山子脚',text)
        text=re.sub('^[^0-9路街里村]子林(?=[0-9])',lambda m:m[0] if m[0]=='枋子林' else '檨子林',text)
        text=re.sub('^(?=(?:10(?:之|-)60|10(?:之|-)94|10(?:之|-)59|10(?:之|-)98|10(?:之|-)89|65(?:之|-)9)號)','草店',text)
        text=re.sub('^(?=(?:61(?:之|-)41|61(?:之|-)13|16(?:之|-)32|16(?:之|-)19)號)','仙草',text)
        text=re.sub('^(?=(?:15(?:之|-)6)號)','內角',text)
        text=re.sub('^(?=(?:58(?:之|-)12)號)','竹子門',text)
        text=re.sub('^(?=(?:62(?:之|-)35|62(?:之|-)45)號)','糞箕湖',text)
        text=re.sub('^(?=(?:5(?:之|-)7)號)','大排竹',text)
        text=re.sub('^關子嶺45(57|58)號',r'關子嶺45-\1號',text)
        text = re.sub(r'^([^路街巷段號0-9]{2,3})(\d{1,2})(街|路)', lambda m: m[1] + ordinal(int(m[2])) + m[3], text)
        text = re.sub(r'(路|街)(\d)段', lambda m: m[1] + DIGITS[int(m[2])] + '段', text)
    if re.match('[臺台]南市後壁區', text):
        # Some rows repeat the district or name the neighbouring one, and villages were 村 before 2010
        text = re.sub('^(?:[臺台]南市|台南|後壁區|善化鎮|善化區|新化鎮|新化區|新市區|新巿區)+', '', text)
        text=re.sub('^.水區|[0-9]+鄰','',text)
        text = re.sub('^[^路街巷段號]{1,3}(?:里|(?<!新)村)(?:[0-9一二三四五六七八九十]+鄰)?', '', text)
        text = re.sub('^[^路街巷段號]*?[0-9]+鄰', '', text)
        text=re.sub('^竹新村','',text)
        text=re.sub('^(?:[^路街巷段號0-9]{2,3}里)(?=[^0-9])','',text)
        text=re.sub('^後(?:[?部廓]|[\ue000-\uf8ff])(?=[0-9])','後廍',text)
        text=re.sub('^前[^路街巷段號0-9]寮(?=[0-9])','前菁寮',text).replace('藥店口','葯店口')
        text=re.sub('^(?:[?]|[\ue000-\uf8ff])寮(?=[0-9])','菁寮',text)
        text=re.sub('^療(?=[0-9])','頂寮',text)
        text=re.sub('^([^0-9]*[0-9]+(?:之[0-9]+)?)附[0-9]+號?',r'\1號',text)
        text=re.sub('^([^路街巷段號0-9]{2,3}[0-9]+(?:-|之)[0-9]+)$',r'\1號',text)
        text=re.sub('^竹厝46(?=之24|-24)','新厝46',text)
        text=re.sub('^(?=(?:141(?:之|-)8|147(?:之|-)45|161(?:之|-)2|170(?:之|-)24|175(?:之|-)16|175(?:之|-)17|175(?:之|-)44|175(?:之|-)49|175(?:之|-)57|195(?:之|-)33|300|310|318|319|321|327|330|339|353|355|43(?:之|-)46|97(?:之|-)5)(?:號|附|$))','後壁',text)
        text=re.sub('^(?=(?:86(?:之|-)16)(?:號|附|$))','菁寮',text)
        text=re.sub('^(?=(?:104(?:之|-)14|12(?:之|-)18|12(?:之|-)19|12(?:之|-)20|148(?:之|-)9|182(?:之|-)4|2(?:之|-)1|202(?:之|-)6|21|232|249(?:之|-)15|49(?:之|-)10|86(?:之|-)1)(?:號|附|$))','上茄苳',text)
        text=re.sub('^(?=(?:1(?:之|-)12|137(?:之|-)3|144(?:之|-)6|86(?:之|-)18|87(?:之|-)12|87(?:之|-)3|87(?:之|-)6|87(?:之|-)7)(?:號|附|$))','土溝',text)
        text=re.sub('^(?=(?:142|200(?:之|-)5|58(?:之|-)5|77(?:之|-)7)(?:號|附|$))','下寮',text)
        text=re.sub('^(?=(?:108(?:之|-)22|108(?:之|-)34|108(?:之|-)65|108(?:之|-)7|108(?:之|-)72|108(?:之|-)73|108(?:之|-)80|108(?:之|-)81|108(?:之|-)84|4(?:之|-)2|59(?:之|-)23|59(?:之|-)58|59(?:之|-)66|82(?:之|-)3)(?:號|附|$))','後壁寮',text)
        text=re.sub('^(?=(?:100(?:之|-)20|147(?:之|-)43|147(?:之|-)46|147(?:之|-)47|147(?:之|-)53|147(?:之|-)60|147(?:之|-)69|188(?:之|-)13|45(?:之|-)3|81(?:之|-)6|81(?:之|-)9|95)(?:號|附|$))','新港東',text)
        text=re.sub('^(?=(?:125(?:之|-)53|129(?:之|-)10|58(?:之|-)22|58(?:之|-)28|58(?:之|-)33|58(?:之|-)36|58(?:之|-)37|58(?:之|-)38|84(?:之|-)2)(?:號|附|$))','下茄苳',text)
        text=re.sub('^(?=(?:105(?:之|-)3|61(?:之|-)1|70(?:之|-)11|90(?:之|-)20)(?:號|附|$))','竹圍後',text)
        text=re.sub('^(?=(?:5(?:之|-)16|5(?:之|-)41)(?:號|附|$))','本協',text)
        text=re.sub('^(?=(?:105(?:之|-)11|105(?:之|-)12)(?:號|附|$))','前菁寮',text)
        text=re.sub('^(?=(?:19(?:之|-)1)(?:號|附|$))','烏樹林',text)
        text=re.sub('^(?=(?:105(?:之|-)40|105(?:之|-)90|197|197(?:之|-)1|197(?:之|-)10|197(?:之|-)12|197(?:之|-)13|197(?:之|-)15|197(?:之|-)2|197(?:之|-)9|41(?:之|-)19|41(?:之|-)27|41(?:之|-)33|41(?:之|-)38|41(?:之|-)44|41(?:之|-)59|72|92(?:之|-)15)(?:號|附|$))','頂寮',text)
        text=re.sub('^(?=(?:174(?:之|-)3)(?:號|附|$))','白沙屯',text)
        text=re.sub('^(?=(?:11(?:之|-)8)(?:號|附|$))','長短樹',text)
        text=re.sub('^(?=(?:25(?:之|-)8)(?:號|附|$))','新厝',text)
        text=re.sub('^(?=(?:183(?:之|-)6|208)(?:號|附|$))','中寮',text)
        text=re.sub('^新港東147221(?=號|$)','新港東147-221',text)
        text=re.sub('^871(?=號|$)','頂寮87-1',text)
        text=re.sub('^14746(?=號|$)','新港東147-46',text)
        text=re.sub('^頂寮4159(?=號|$)','頂寮41-59',text)
        text=re.sub('^新港東147228(?=號|$)','新港東147-228',text)
        text=re.sub('^菁寮413(?=號|$)','菁寮41-3',text)
        text=re.sub('^上茄苳1009(?=號|$)','上茄苳100-9',text)
        text=re.sub('^中寮434(?=號|$)','中寮43-4',text)
        text=re.sub('^4164(?=號|$)','頂寮41-64',text)
        text=re.sub('^10556(?=號|$)','頂寮105-56',text)
        text=re.sub('^頂寮10512(?=號|$)','頂寮105-12',text)
        text = re.sub(r'^([^路街巷段號0-9]{2,3})(\d{1,2})(街|路)', lambda m: m[1] + ordinal(int(m[2])) + m[3], text)
        text = re.sub(r'(路|街)(\d)段', lambda m: m[1] + DIGITS[int(m[2])] + '段', text)
    if re.match('[臺台]南市將軍區', text):
        # Some rows repeat the district or name the neighbouring one, and villages were 村 before 2010
        text = re.sub('^(?:[臺台]南市|台南|將軍區|善化鎮|善化區|新化鎮|新化區|新市區|新巿區)+', '', text)
        text = re.sub(r'^(長沙|玉山|三吉|平沙|廣山|鯤鯓|長榮|將富)[里村](\d+鄰)?(?=\d)', r'\1', text)
        text = re.sub('^[^路街巷段號]{1,3}(?:里|(?<!新)村)(?:[0-9一二三四五六七八九十]+鄰)?', '', text)
        text = re.sub('^[^路街巷段號]*?[0-9]+鄰', '', text)
        text = re.sub(r'^巷埔里(\d+鄰)?', '', text)
        text = re.sub(r'^西華38及39(?=號)', '西華38', text)
        text = re.sub(r'^長沙65-2 ?65-3.*', '長沙65-2號', text)
        text = re.sub(r'^([^路街巷段號0-9]{2,3})(\d{1,2})(街|路)', lambda m: m[1] + ordinal(int(m[2])) + m[3], text)
        text = re.sub(r'(路|街)(\d)段', lambda m: m[1] + DIGITS[int(m[2])] + '段', text)
    if re.match('[臺台]南市玉井區', text):
        # Some rows repeat the district or name the neighbouring one, and villages were 村 before 2010
        text = re.sub('^(?:[臺台]南市|台南|玉井區|善化鎮|善化區|新化鎮|新化區|新市區|新巿區)+', '', text)
        text=re.sub('^公.?(?=[0-9])','公舘',text)
        text = re.sub('^[^路街巷段號]{1,3}(?:里|(?<!新)村)(?:[0-9一二三四五六七八九十]+鄰)?', '', text)
        text = re.sub('^[^路街巷段號]*?[0-9]+鄰', '', text)
        text=re.sub('^[^\u4e00-\u9fff0-9]?.?吧哖','噍吧哖',text)
        text=re.sub('^仁愛路(?=[0-9])','仁愛街',text)
        text=re.sub('(?<=[0-9])[，、].*號','號',text)
        text = re.sub(r'^([^路街巷段號0-9]{2,3})(\d{1,2})(街|路)', lambda m: m[1] + ordinal(int(m[2])) + m[3], text)
        text = re.sub(r'(路|街)(\d)段', lambda m: m[1] + DIGITS[int(m[2])] + '段', text)
    text = text.replace('臺南市', '').replace('東區', '').replace('安南區', '').replace('永康區', '').replace('仁德區', '').replace('歸仁區', '').replace('善化區', '').replace('新化區', '').replace('新市區', '').replace('安定區', '').replace('麻豆區', '').replace('佳里區', '').replace('新營區', '').replace('關廟區', '').replace('西港區', '').replace('七股區', '').replace('鹽水區', '').replace('柳營區', '').replace('學甲區', '').replace('下營區', '').replace('白河區', '').replace('後壁區', '').replace('將軍區', '').replace('玉井區', '')
    found = re.search(r'^(.*?)(\d+)(?:之(\d+)號|號之(\d+)|號)', text)
    return found[1] + found[2] + ''.join('-' + x for x in found.groups()[2:] if x) if found else text


@functools.lru_cache(None)
def communities_at(address):
    return [n for n, p in PATTERNS.items() if p.fullmatch(address)] + DOORS.get(address, [])


def outer_district(row):
    found = re.match('[臺台]南市(..區)', row['土地位置建物門牌'])
    return found[1] if found and found[1] in OUTER_BLOCKS else None


def community_of(row):
    if not row['建築完成年月']:
        return None
    done = row['建築完成年月'].zfill(7)
    # Some street names occur in several districts, so a community outside the old city names its own
    outer = outer_district(row)
    return next((n for n in communities_at(short_address(row['土地位置建物門牌'])) if COMMUNITIES[n].get('district') == outer and done in COMMUNITIES[n].get('done', done).split()), None)


def block_of(row):
    address, outer = short_address(row['土地位置建物門牌']), outer_district(row)
    # Districts added after Yongkang carry their name in blocks.json, because their streets repeat names used elsewhere
    names = [p + a for p in ([outer, ''] if outer else ['']) for a in (address, re.sub(r'-\d+$', '', address))]
    block = next((BLOCKS[n] for n in names if n in BLOCKS), None)
    if block is None:
        return None
    return block if next((d for d, (first, last) in OUTER_BLOCKS.items() if first <= block <= last), None) == outer else None


def unit_of(row):
    if row['棟及號']:
        return row['棟及號']
    text = row['土地位置建物門牌'].translate(NARROW).replace(' ', '')
    rest = re.sub(r'^.*?號', '', text)
    if not rest:
        return re.sub(r'^臺南市(東|安南|北|安平|中西|南|永康|仁德|歸仁|善化|新化|新市|安定|麻豆|佳里|新營|關廟|西港|七股|鹽水|柳營|學甲|下營|白河|後壁|將軍|玉井)區', '', text)
    return numerals(rest)


def numerals(text):
    return re.sub('[%s十]+' % DIGITS, lambda m: str(floor_number(m[0]) or m[0]), text)


# Houses that got a new number after a sale: number in the sale records -> number today
with open(os.path.join(ROOT, 'data', 'renumbered.json'), encoding='utf-8') as f:
    RENUMBERED = json.load(f)


def unit_key(row):
    """House number, floor and door, written the same way in every file"""
    address = short_address(row['土地位置建物門牌'])
    address = RENUMBERED.get((outer_district(row) or '') + address, address)
    return numerals(address + re.sub(r'^.*?號(之\d+)?', '', row['土地位置建物門牌'].translate(NARROW).replace(' ', '')))


def rooms_of(row):
    counts = [row['建物現況格局-' + k] or '0' for k in '房廳衛']
    return ''.join(n + k for n, k in zip(counts, '房廳衛') if n != '0')


# Projects that sell flats and whole houses under one name, told apart by type or number of floors
VARIANTS = {
    '森美學NO.20': (('透天', '森美學NO.20透天'),),
    '水立方': (('透天', '水立方透天'),),
    '遠丞沁安': (('透天', '遠丞沁安透天'),),
    '為有巢安吉閣樓': (('透天', '為有巢安吉閣樓透天區'),),
    '立吉利故鄉7': (('透天', '立吉利故鄉7透天區'),),
    '臺邦第一景': (('透天', '臺邦第一景透天區'),),
    '樹谷PARK': (('透天', '樹谷PARK透天區'),),
    '雋築': (('透天', '雋築透天'),),
    '林森薈': (('透天', '林森薈透天'),),
    '林森薈3': (('透天', '林森薈3透天'),),
    '大京藏三期': (('透天', '大京藏三期透天區'),),
    '聿川沐夏': (('透天', '聿川沐夏透天區'),),
    '誠銳天籟': (('透天', '誠銳天籟透天區'),),
    '慕光里': (('透天', '慕光里透天區'),),
    '諧作悅大樓': (('透天', '諧作悅透天區'),),
    '交響悅大樓': (('透天', '交響悅透天區'),),
    '逸墅家8': (('透天', '逸墅家8透天區'),),
    '中正美學': (('透天', '中正美學透天區'),),
    '麻豆蒔上': (('透天', '綠品苑2'),),
    '誠銳大謙': (('透天', '誠銳大謙透天區'),),
    '森·鄰大樓社區': (('透天', '森·鄰透天區'),),
    '高第璞璞': (('透天', '高第璞璞透天區'),),
    '東拾麗緻15': (('透天', '東拾麗緻15（竹子腳177號之2～17）'),),
    '聽心苑': (('透天', '聽心苑（民治路87巷13～27號）'),),
    '皇邑（新化）華廈區': (('透天', '皇邑（新化）透天區'),),
    '協奏曲3華廈區': (('透天', '協奏曲3透天區'), ('5', '協奏曲3公寓區')),
}


def variant(row, name):
    return next((v for test, v in VARIANTS.get(name, ()) if test in (row['建物型態'][:2], row.get('總樓層數'))), name)


def presale_of(row):
    name = (row.get('建案名稱') or '').strip().upper()
    if '安南區' in row['土地位置建物門牌']:
        found = JIUFEN.get(name)
        # Two projects sell towers and whole houses under one name
        houses = found and row['建物型態'].startswith('透天') and found + ' 透天'
        return houses if houses in COMMUNITIES else found
    if '永康區' in row['土地位置建物門牌']:
        return YONGKANG.get(name)
    if '南市仁德區' in row['土地位置建物門牌']:
        return RENDE.get(name)
    if '南市歸仁區' in row['土地位置建物門牌']:
        return GUEIREN.get(name)
    if '南市善化區' in row['土地位置建物門牌']:
        return SHANHUA.get(name)
    if '南市新化區' in row['土地位置建物門牌']:
        return variant(row, XINHUA.get(name))
    if '南市新市區' in row['土地位置建物門牌']:
        return variant(row, XINSHI.get(name))
    if '南市安定區' in row['土地位置建物門牌']:
        return variant(row, ANDING.get(name))
    if '南市麻豆區' in row['土地位置建物門牌']:
        return variant(row, MADOU.get(name))
    if '南市佳里區' in row['土地位置建物門牌']:
        return variant(row, JIALI.get(name))
    if '南市新營區' in row['土地位置建物門牌']:
        return variant(row, XINYING.get(name))
    if '南市關廟區' in row['土地位置建物門牌']:
        return variant(row, GUANMIAO.get(name))
    if '南市西港區' in row['土地位置建物門牌']:
        return variant(row, XIGANG.get(name))
    if '南市七股區' in row['土地位置建物門牌']:
        return variant(row, QIGU.get(name))
    if '南市鹽水區' in row['土地位置建物門牌']:
        return variant(row, YANSHUI.get(name))
    if '南市柳營區' in row['土地位置建物門牌']:
        return variant(row, LIUYING.get(name))
    if '南市學甲區' in row['土地位置建物門牌']:
        return variant(row, XUEJIA.get(name))
    if '南市下營區' in row['土地位置建物門牌']:
        return variant(row, XIAYING.get(name))
    if '南市白河區' in row['土地位置建物門牌']:
        return variant(row, BAIHE.get(name))
    if '南市後壁區' in row['土地位置建物門牌']:
        return variant(row, HOUBI.get(name))
    if '南市將軍區' in row['土地位置建物門牌']:
        return variant(row, JIANGJUN.get(name))
    if '南市玉井區' in row['土地位置建物門牌']:
        return variant(row, YUJING.get(name))
    if '南市北區' in row['土地位置建物門牌']:
        return NORTH.get(name)
    if '南市安平區' in row['土地位置建物門牌']:
        return ANPING.get(name)
    if '南市中西區' in row['土地位置建物門牌']:
        return WEST.get(name)
    if '南市南區' in row['土地位置建物門牌']:
        return SOUTH.get(name)
    return EAST.get(name) or next((v for k, v in PRESALE.items() if k in name), None)


def fetch(path):
    with tempfile.TemporaryDirectory() as folder:
        target = os.path.join(folder, 'file')
        subprocess.run(['curl', '-fsSL', '--retry', '4', '--retry-delay', '10', '--retry-all-errors', '-m', '120',
                        '-A', 'Mozilla/5.0', '-o', target, SITE + path], check=True)
        with open(target, 'rb') as f:
            return f.read()


def opened(blob):
    return zipfile.ZipFile(io.BytesIO(blob)) if zipfile.is_zipfile(io.BytesIO(blob)) else None


def relevant(text, kind, source):
    reader = csv.DictReader(io.StringIO(text))
    if not {'鄉鎮市區', '交易年月日', '總價元', '編號'} <= set(reader.fieldnames or []):
        raise SystemExit('Unexpected columns in ' + source)
    for row in reader:
        district = row['鄉鎮市區']
        streets = {'安南區': ANNAN_STREETS, '永康區': YONGKANG_STREETS, '仁德區': RENDE_STREETS, '歸仁區': GUEIREN_STREETS, '善化區': SHANHUA_STREETS, '新化區': XINHUA_STREETS, '新市區': XINSHI_STREETS, '安定區': ANDING_STREETS, '麻豆區': MADOU_STREETS, '佳里區': JIALI_STREETS, '新營區': XINYING_STREETS, '關廟區': GUANMIAO_STREETS, '西港區': XIGANG_STREETS, '七股區': QIGU_STREETS, '鹽水區': YANSHUI_STREETS, '柳營區': LIUYING_STREETS, '學甲區': XUEJIA_STREETS, '下營區': XIAYING_STREETS, '白河區': BAIHE_STREETS, '後壁區': HOUBI_STREETS, '將軍區': JIANGJUN_STREETS, '玉井區': YUJING_STREETS, '北區': NORTH_STREETS, '安平區': ANPING_STREETS, '中西區': WEST_STREETS, '南區': SOUTH_STREETS}.get(district)
        if streets:
            # Files before the third quarter of 2021 leave the district out of the address
            if district not in row['土地位置建物門牌']:
                row['土地位置建物門牌'] = '臺南市' + district + re.sub('^[臺台]南市', '', row['土地位置建物門牌'])
            # Some rows carry the wrong district
            if district == '安平區' and not streets.search(row['土地位置建物門牌']):
                continue
            if kind == 'a' and (community_of(row) or block_of(row) is not None) or kind == 'b' and (presale_of(row) or streets.search(row['土地位置建物門牌'])):
                yield {f: (row.get(f) or '').strip() for f in FIELDS} | {'來源': source, '檔別': kind}
            continue
        if row['鄉鎮市區'] != '東區':
            continue
        if PLACE.search(row['土地位置建物門牌']) or presale_of(row) or kind == 'a' and (community_of(row) or block_of(row) is not None):
            yield {f: (row.get(f) or '').strip() for f in FIELDS} | {'來源': source, '檔別': kind}


def release_end(archive):
    text = archive.read('build_time.xml').decode('utf-8-sig')
    found = re.search(r'登記日期.*?至\s*(\d+)年(\d+)月(\d+)日', text)
    if not found:
        raise SystemExit('No period in build_time.xml')
    y, m, d = map(int, found.groups())
    return datetime.date(y + 1911, m, d)


def quarter_of(end):
    """Season file that will hold a release: the quarter in which it is published."""
    published = end + datetime.timedelta(days=11)
    return '%dS%d' % (published.year - 1911, (published.month + 2) // 3)


# Sales behind each community, filled by build(), and what data/parts.csv knows about them
KEPT = collections.defaultdict(list)
# Price per ping without parking by serial number, None when parking cannot be taken out; filled by build() for rank.py
PRICED = {}
PARTS = parts.load()


def update_store(rows, others):
    have = {r['來源'] for r in rows}
    page = fetch('DownloadHistory_ajax_list').decode('utf-8', 'replace')
    paths = ['DownloadHistory?type=history&fileName=' + d for d in sorted(set(re.findall(r"""['"](20\d{6})['"]""", page)))]
    paths.append('Download?type=zip&fileName=lvr_landcsv.zip')
    good = 0
    for path in paths:
        archive = opened(fetch(path))
        if not archive:
            print('not a zip:', path)
            continue
        good += 1
        end = release_end(archive)
        source = end.strftime('%Y%m%d')
        if source in have or quarter_of(end) in have:
            continue
        texts = {kind: archive.read('d_lvr_land_%s.csv' % kind).decode('utf-8-sig', 'replace') for kind in 'ab'}
        new = [r for kind in 'ab' for r in relevant(texts[kind], kind, source)]
        for text in texts.values():
            parts.take(text, PARTS)
        others += [r for kind in 'ab' for r in plots.pick(texts[kind], kind, source, sys.modules[__name__])]
        # A marker keeps releases without relevant rows from being fetched as new again.
        rows += new or [dict.fromkeys(FIELDS, '') | {'來源': source}]
        have.add(source)
        print('added release', source, len(new))
    if not good:
        raise SystemExit('No release could be opened')
    waiting = {}
    for source in have:
        if 'S' not in source:
            end = datetime.datetime.strptime(source, '%Y%m%d').date()
            waiting.setdefault(quarter_of(end), set()).add(source)
    for season, sources in waiting.items():
        files = {}
        for kind in 'ab':
            try:
                files[kind] = fetch('DownloadSeason?season=%s&fileName=d_lvr_land_%s.csv' % (season, kind)).decode('utf-8-sig', 'replace')
            except subprocess.CalledProcessError:
                files[kind] = ''
        if not all('鄉鎮市區' in t[:200] for t in files.values()):
            continue
        new = [r for kind in 'ab' for r in relevant(files[kind], kind, season)]
        before = sum(r['來源'] in sources and bool(r['編號']) for r in rows)
        if len(new) < before * .95:
            print('season', season, 'looks incomplete:', len(new), 'of', before)
            continue
        for text in files.values():
            parts.take(text, PARTS)
        # The last release date is kept as a marker for the date shown on the map.
        rows = [r for r in rows if r['來源'] not in sources] + new
        rows.append(dict.fromkeys(FIELDS, '') | {'來源': max(sources)})
        others = [r for r in others if r['來源'] not in sources] + [r for kind in 'ab' for r in plots.pick(files[kind], kind, season, sys.modules[__name__])]
        print('season', season, 'replaced', before, 'rows with', len(new))
    return rows, others


def floor_number(text):
    s = text.replace('層', '').strip()
    if not s or any(c not in DIGITS + '十' for c in s):
        return None
    if '十' in s:
        a, b = s.split('十')
        return (DIGITS.index(a) if a else 1) * 10 + (DIGITS.index(b) if b else 0)
    return DIGITS.index(s)


def number(row, field):
    return float(row[field] or 0)


def close(a, b):
    """One house in both files: signed within three days, at a total within 6 percent"""
    x, y = int(a['總價元']), int(b['總價元'])
    return abs(int(a['交易年月日']) - int(b['交易年月日'])) <= 3 and abs(x - y) <= .06 * y


DAY = r'(\d{2,3})\s*[年./]\s*(\d{1,2})\s*[月./]\s*(\d{1,2})\s*日?'
SUM = r'([\d,]+(?:\.\d+)?)\s*(萬?)'
# Wordings used when a presale contract changes hands: a date, then the new total
RESOLD = [re.compile(DAY + x + SUM) for x in (
    r'(?:轉讓|讓渡|讓與|權利買賣)[^\d。；]{0,24}?(?:價格|金額)[^\d。；變同加減]{0,8}',
    r'(?:簽立讓渡書)[^\d。；]{0,6}金額[^\d。；變同]{0,8}',
    r'[^\d]{0,3}(?:讓渡|轉讓)(?:金額|價格)[^\d。；變同]{0,8}')]


def resold(row):
    """Later prices of a presale contract, as filed in the notes: [year and month, total in 10,000 TWD]"""
    note, first, out = row['備註'].translate(NARROW).replace('：', ':'), int(row['總價元']) / 1e4, set()
    for form in RESOLD:
        for y, m, d, amount, unit in form.findall(note):
            total = float(amount.replace(',', '')) / (1 if unit else 1e4)
            # Anything far from the first price is a typing error or a part payment
            if 105 <= int(y) <= 130 and 1 <= int(m) <= 12 and .7 * first <= total <= 2 * first:
                out.add((int(y) * 100 + 191100 + int(m), round(total)))
    return sorted(out)


def middle(values):
    values = sorted(values)
    return values[len(values) // 2] if values else 0


def built_area(row):
    return (number(row, '建物移轉總面積平方公尺') - number(row, '車位移轉總面積平方公尺')) / 3.305785


def usual_house_price(rows):
    """Usual price per ping of whole houses by district and year, to find sales far below it."""
    table = collections.defaultdict(list)
    for row in rows:
        if row['檔別'] == 'a' and row['建物型態'].startswith('透天') and built_area(row) >= 15:
            table[house_place(row)].append(int(row['總價元']) / 1e4 / built_area(row))
    return {k: middle(v) for k, v in table.items() if len(v) >= 10}


def house_place(row):
    found = re.match('(?:[臺台]南市)?(.{1,2}區)', row['土地位置建物門牌'].translate(NARROW).replace(' ', ''))
    return found and found[1], row['交易年月日'].zfill(7)[:3]


def far_below(row, usual):
    """A price under 30% of what is usual: a share, a transfer in the family or the like."""
    return int(row['總價元']) / 1e4 < .3 * usual.get(house_place(row), 0) * built_area(row)


def single_units(key):
    """Several flats sold in one deal ('...51 2樓之1.2樓之2.3樓之1') count one by one."""
    if not isinstance(key, str):
        return [key]
    key = key.replace('髏', '樓')
    first, *more = key.split('.')
    found = re.match(r'(.*?)(\d樓(?:之\d+)?)$', first)
    if not found or not all(re.fullmatch(r'\d+樓(?:之\d+)?', m) for m in more) or not more:
        # A second address in the same row is mostly the land or an extra door of the first one
        return [re.split('[.,，、&；;及]', key)[0]]
    return [first, *(found[1] + m for m in more)]


def build(rows):
    sales, aside, units, later = (collections.defaultdict(list) for _ in range(4))
    other = collections.Counter()
    seen = set()
    KEPT.clear()
    PRICED.clear()
    shelved = collections.defaultdict(list)
    rows = [r for r in rows if r['編號'] and '建物' in r['交易標的'] or r['檔別'] == 'b']

    def is_star(row):
        return row['檔別'] == 'a' and row['建築完成年月'].startswith('11301') and PLACE.search(row['土地位置建物門牌'])

    def contract(row):
        return presale_of(row), row['棟及號'], row['移轉層次'], row['交易年月日'], row['總價元']

    usual = usual_house_price(rows)
    sizes = collections.defaultdict(list)

    def part_of_house(name, row):
        # Half of a house shows as half of the floor area and of the land of its neighbours
        found = sizes[name, row['檔別']]
        if len(found) < 3:
            return built_area(row) < 15
        area, land = (middle([f[i] for f in found]) for i in (0, 1))
        own = number(row, '土地移轉總面積平方公尺') / 3.305785
        return built_area(row) < .6 * area and own < .6 * land

    def add(name, row, building, unit):
        if row['編號'] in seen:
            return
        seen.add(row['編號'])
        date = row['交易年月日'].zfill(7)
        month = int(date[:3]) * 100 + 191100 + int(date[3:5])
        price = round(number(row, '單價元平方公尺') * 3.305785 / 1e4, 1)
        area = round((number(row, '建物移轉總面積平方公尺') - number(row, '車位移轉總面積平方公尺')) / 3.305785, 1)
        total = round(int(row['總價元']) / 1e4)
        # Whole houses sold before they have an address are not listed as communities yet
        house = COMMUNITIES[name].get('house') if name in COMMUNITIES else row['建物型態'].startswith('透天')
        floor = 0 if house else floor_number(row['移轉層次'])
        extra = [unit_of(row), rooms_of(row), round(number(row, '車位總價元') / 1e4)]
        reason = ('解約' if row['解約情形'] else '特殊關係' if re.search('親友|員工|特殊關係|共有人', row['備註'])
                  else '資料不全' if floor is None or price <= 0 or area <= 0 else '非整戶' if house and part_of_house(name, row) else '價格偏低' if house and row['檔別'] == 'a' and far_below(row, usual) else '一樓或店面' if floor == 1 or building == 'S' else '')
        if reason != '解約':
            units[name].append(unit)
        if reason:
            label = '、'.join(str(floor_number(x) or x) for x in re.split('[,，、]', row['移轉層次']) if x) or '－'
            aside[name].append([building, label, month, price, area, total, reason, *extra])
            shelved[name].append(row)
        else:
            sales[name].append([building, floor, month, price, area, total, '', *extra])
            KEPT[name].append(row)
            parking, bay = extra[2], number(row, '車位移轉總面積平方公尺')
            for when, paid in resold(row):
                # Parking at its first price. No price per ping when parking is not split out.
                later[name].append([when, round((paid - parking) / area, 1) if parking or not bay else 0, area, paid, total, unit_of(row)])

    finished = collections.defaultdict(list)
    for row in rows:
        if row['檔別'] == 'a' and community_of(row):
            finished[community_of(row)].append(row)
    for row in rows:
        name = community_of(row) if row['檔別'] == 'a' else presale_of(row)
        if name and built_area(row) > 0:
            sizes[name, row['檔別']].append((built_area(row), number(row, '土地移轉總面積平方公尺') / 3.305785))
    for name, found in finished.items():
        for row in found:
            add(name, row, '', unit_key(row))
    same = {(name, r['交易年月日'], r['總價元']) for name, found in finished.items() for r in found}
    completed = [r for r in rows if is_star(r)]
    dates = {(r['交易年月日'], r['移轉層次']) for r in completed}
    prices = {(r['總價元'], r['移轉層次']) for r in completed}
    cancelled = {contract(r) for r in rows if r['檔別'] == 'b' and r['解約情形']}
    for row in completed:
        add(STAR, row, '', row['土地位置建物門牌'])
    for row in rows:
        if row['檔別'] == 'a':
            if not is_star(row) and not community_of(row) and block_of(row) is None:
                other['成屋 ' + re.sub('號.*', '號', row['土地位置建物門牌'])] += 1
            continue
        name = presale_of(row)
        if not name:
            other['預售 ' + (row['建案名稱'] or row['土地位置建物門牌'])] += 1
        elif name == STAR:
            # Presale contracts that the completed-home file does not repeat
            if (row['交易年月日'], row['移轉層次']) not in dates and (row['總價元'], row['移轉層次']) not in prices:
                add(name, row, '', completed[0]['土地位置建物門牌'])
        elif not row['解約情形'] and contract(row) in cancelled:
            continue
        elif name in COMMUNITIES:
            # A presale contract comes back in the completed-home file. Its date or total may change, for example when parking is added.
            house = COMMUNITIES[name].get('house')
            again = any(close(r, row) if house else r['移轉層次'] == row['移轉層次'] and (r['交易年月日'] == row['交易年月日'] or r['總價元'] == row['總價元'])
                        for r in finished[name])
            # Skipped as well once every home has a completed-home record
            if (name, row['交易年月日'], row['總價元']) not in same and not again and len(set(units[name])) < COMMUNITIES[name].get('units', 999):
                add(name, row, '', (row['棟及號'], row['移轉層次']))
        else:
            add(name, row, (row['棟及號'] or '?')[0], (row['棟及號'], row['移轉層次']))
    # Many completed homes are filed with parking inside the price per ping: it is taken out where the community shows what a space costs
    market = parts.markets(PARTS, KEPT)
    for table, sources in ((sales, KEPT), (aside, shelved)):
        for name in table:
            if name in COMMUNITIES and COMMUNITIES[name].get('house'):
                continue
            for line, row in zip(table[name], sources[name]):
                found = [] if line[1] == 0 else parts.without_parking(name, row, PARTS, market)
                if found:
                    PRICED[row['編號']] = found[0]
                    line += [found[1], line[3]] if found[0] else [found[1]]
                    line[3] = found[0] or line[3]
    # Homes sold before this file starts (2021), so that older communities are not undercounted
    for name, c in COMMUNITIES.items():
        if c.get('before'):
            units[name] = [numerals(x) for x in c['before']] + [unit_key(r) for r in finished[name]]
    for table in (sales, aside):
        for name in table:
            table[name].sort(key=lambda r: r[2])
    for found in later.values():
        found.sort()
    return sales, aside, {k: len({one for key in v for one in single_units(key)}) for k, v in units.items()}, other, later


def build_blocks(rows):
    table = collections.defaultdict(list)
    seen = set()
    usual = usual_house_price(rows)
    for row in rows:
        if row['檔別'] != 'a' or '建物' not in row['交易標的'] or not row['編號'] or row['編號'] in seen:
            continue
        block = block_of(row)
        if block is None:
            continue
        seen.add(row['編號'])
        date = row['交易年月日'].zfill(7)
        area = (number(row, '建物移轉總面積平方公尺') - number(row, '車位移轉總面積平方公尺')) / 3.305785
        total = round(int(row['總價元']) / 1e4)
        kind = row['建物型態'].split('(')[0].replace('透天厝', '透天')
        reason = ('特殊關係' if re.search('親友|員工|特殊關係|共有人', row['備註']) else '資料不全' if area <= 0
                  else '非整戶' if kind == '透天' and (area < 15 or 0 < number(row, '土地移轉總面積平方公尺') < 23)
                  else '價格偏低' if kind == '透天' and far_below(row, usual) else '')
        built = row['建築完成年月'].zfill(7)[:3]
        table[block].append([re.sub('^臺南市?(東|安南|北|安平|中西|南|永康|仁德|歸仁|善化|新化|新市|安定|麻豆|佳里|新營|關廟|西港|七股|鹽水|柳營|學甲|下營|白河|後壁|將軍|玉井)區|^臺南市', '', row['土地位置建物門牌'].translate(NARROW).replace(' ', '')), kind,
                             int(date[:3]) * 100 + 191100 + int(date[3:5]), round(number(row, '單價元平方公尺') * 3.305785 / 1e4, 1),
                             round(area, 1), round(number(row, '土地移轉總面積平方公尺') / 3.305785, 1), total,
                             int(built) + 1911 if built.isdigit() and int(built) else 0, reason])
    for found in table.values():
        found.sort(key=lambda r: r[2])
    return table


def main():
    rows = []
    with open(STORE, encoding='utf-8', newline='') as f:
        rows = list(csv.DictReader(f))
    with open(plots.STORE, encoding='utf-8', newline='') as f:
        others = list(csv.DictReader(f))
    old_rows = list(rows)
    old = build(rows)
    if '--offline' not in sys.argv:
        rows, others = update_store(rows, others)
    sales, aside, units, other, later = build(rows)
    for name in old[2]:
        before = len(old[0][name]) + len(old[1][name])
        after = len(sales[name]) + len(aside[name])
        # A few rows may go: a presale contract is dropped once the finished home is filed
        if after < before * .9 - 3:
            raise SystemExit('%s dropped from %d to %d rows; nothing written' % (name, before, after))
    count = lambda table: sum(map(len, table[0].values())) + sum(map(len, table[1].values()))
    if count((sales, aside)) < count(old) * .99:
        raise SystemExit('Project sales dropped; nothing written')
    old_blocks, blocks = sum(map(len, build_blocks(list(old_rows)).values())), build_blocks(rows)
    if sum(map(len, blocks.values())) < old_blocks * .98:
        raise SystemExit('Block sales dropped; nothing written')
    through = max(r['來源'] for r in rows if 'S' not in r['來源'])
    order = [n for n in dict.fromkeys([*PRESALE.values(), *COMMUNITIES, *JIUFEN.values(), *NORTH.values(), *ANPING.values(), *EAST.values(), *WEST.values(), *SOUTH.values(), *sales, *aside]) if sales[n] or units.get(n)]
    details = parts.facts(PARTS, KEPT, {n for n, c in COMMUNITIES.items() if c.get('house')})
    dump = lambda table: ',\n'.join(" '%s':%s" % (n.replace("'", "\\'"), json.dumps(table[n], ensure_ascii=False, separators=(',', ':'))) for n in order if table.get(n))
    text = ('// Written by tools/update_prices.py. Do not edit by hand.\n'
            '// Row: building, floor, year and month, price per ping excluding parking (10,000 TWD), floor area (ping), total (10,000 TWD). Floor 0 is a whole house.\n'
            '// Then: reason when set aside, unit, rooms, parking price (10,000 TWD, 0 when not split out).\n'
            '// Then, if parking was filed inside the price: 1 and the filed price per ping when the price here is an estimate without parking, 2 when parking is still in it.\n'
            "const salesThrough='%s/%s/%s'\n" % (through[:4], through[4:6], through[6:]) +
            'const sales={\n' + dump(sales) + '\n}\n'
            '// Rows left out of the medians, with the reason in the last column. Floors are text.\n'
            'const setAside={\n' + dump(aside) + '\n}\n'
            '// Distinct units with a contract that was not cancelled\n'
            '// Presale contracts sold on, from the notes: year and month, price per ping with parking at its first price (0 unknown), floor area, total, first total, unit\n'
            'const transfers={\n' + dump(later) + '\n}\n'
            'const registered={\n' + dump(units) + '\n}\n'
            '// Common area, parking and management of the buildings, see tools/parts.py\n'
            'const facts={\n' + dump(details) + '\n}\n'
            '// Completed homes sold in each block outside Ping-shi since 2021. Row: address, type, year and month, price per ping, floor area (ping),\n'
            '// land (ping), total (10,000 TWD), year built, reason when left out of the medians.\n'
            'const blockSales={\n' + ',\n'.join(' %d:%s' % (i, json.dumps(blocks[i], ensure_ascii=False, separators=(',', ':'))) for i in sorted(blocks)) + '\n}\n')
    parts.save(PARTS, KEPT)
    placed, lost = plots.write(others, sys.modules[__name__])
    with open(STORE, 'w', encoding='utf-8', newline='') as f:
        writer = csv.DictWriter(f, FIELDS, lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)
    with open(os.path.join(ROOT, 'prices.js'), 'w', encoding='utf-8', newline='\n') as f:
        f.write(text)
    index = os.path.join(ROOT, 'index.html')
    with open(index, encoding='utf-8', newline='') as f:
        page = f.read()
    page, count = re.subn(r'data-plots="[^"]*"', 'data-plots="%s-%d"' % (through, placed + lost), page)
    if count != 1:
        raise SystemExit('data-plots is not in index.html once')
    with open(index, 'w', encoding='utf-8', newline='') as f:
        f.write(page)
    lines = ['登記資料至 ' + through] + ['%s：%d 筆，中位數 %.1f 萬元／坪，登錄 %d 戶' % (n, len(sales[n]) + len(aside[n]), statistics.median(r[3] for r in sales[n]) if sales[n] else 0, units[n]) for n in order]
    lines.append('街廓成交：%d 筆，%d 個街廓' % (sum(map(len, blocks.values())), len(blocks)))
    lines.append('土地、車位與其他成交：%d 筆，另有 %d 筆位置不明' % (placed, lost))
    lines += ['未對應到地圖：%s（%d 筆）' % item for item in other.most_common()]
    print('\n'.join(lines))
    if os.environ.get('GITHUB_STEP_SUMMARY'):
        with open(os.environ['GITHUB_STEP_SUMMARY'], 'a', encoding='utf-8') as f:
            f.write('\n'.join('- ' + x for x in lines) + '\n')


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    main()
