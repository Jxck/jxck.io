# PQC 移行が急がれる理由と対応方法

&nbsp;

「AI が暗号化を破ったかもしれない」「PQC への移行が急がれる」などが話題になっているね。

急に何が起こったの？どれが破られたの？

実は、確かなことは全く公開されてないんだけど、断片から推測される情報が色々あるね。

そして、何が破られたかははっきりわからないけど、移行を前倒すっていう決定自体は事実なので、

どうしていかないといけないかも、考えようね。

# 暗号化が破られるって？

そもそも「暗号化が破られた」ってどういうこと？対応するって、何を対応するの？

その辺から整理しておきたいね。

&nbsp;

まず俺等が日常的に使っている暗号化には、大きく 2 つのフェーズがあるんだ。

Alice と Bob が暗号化通信をしたかったら、二人は同じ鍵を使ってメッセージを暗号化すれば良い。

これを「共通鍵暗号」って言って、 "AES" っていうのが業界標準として使われてるよ。

&nbsp;

でも「Alice と Bob はどうやってその鍵を共有するの？」っていう問題が出る。

そこで、「Alice と Bob だけが同じ鍵を共有できるけど、間で盗み見ている Eve には鍵がわからない」っていう、「鍵交換」ってことをやるんだよね。

ここが「公開鍵暗号方式」ってやつで、 RSA とかが出てくる場面なんだけど、今はもう結構種類があるよ。

- RSA: 素数の因数分解は難しいを使う鍵交換  
- ECDHE: 楕円曲線の離散対数問題ってのを使う鍵交換  
- ML-KEM: 格子暗号っていう理論を使う鍵交換

&nbsp;

で、この「鍵交換」の方は、「ある方向の計算は簡単だけど、逆は難しい」っていう計算をもとにしてるから、「あ、逆をめっちゃ速くできちゃった」があると

前提が崩壊しちゃうんだよね。

特に危ういのが、 RSA の「デカい素数を２つ掛けるのは一瞬だけど、因数分解は大変」っていうのは、コンピュータが早くなると結構解けちゃうから、素数を大きくしないとねっていうことをやってきたんだ。

でも、ここに量子コンピュータが実現すると、「今までと比較にならないくらい速く解けちゃうかも」ってのが、 RSA や ECDHE にはある。

だから、「量子コンピュータが来ても簡単には解けない方式」っていうことで ML-KEM っていうのが開発されて

「量子コンピュータが実用化される前に、みんな移行しておこうね。だいたい 2030 年くらいかな」っていうのが潮流だったんだ。

これを PQC(Post-Quantum Cryptography) つまり、量子コンピュータ耐性のある暗号に移行しようねという意味で、「耐量子暗号」への移行っていう、大きな流れ。

ML-KEM がアメリカの NIST っていうガイドラインに採用されたのが 2024 なんで、今まさに世界が移行中！って感じだったんだ。

# で、何があったの？

ここは、すげーわかりにくいと言うか、ややこしいんだけど、時期的に 2 つの話が同時に起こったんだ。

1 個目は 11/30 に、 Anthropic が AI で見つけたっていう論文

- [https\://github.com/anthropics/formal-math/tree/main/lattices](https://github.com/anthropics/formal-math/tree/main/lattices)

これは、 PQC である ML-KEM の方を破ったぜ！みたいな感じで出てきたんだ。

ただ、よく見るとなんか「は？何この前提？実用的じゃないじゃん」みたいな内容で、みんなが肩透かしを食らったんだ。

なんで、こっちは無視して良い。

&nbsp;

ところが、翌日 12/2 に、 NSA(国家安全保障局), CISA(サイバーセキュリティ・インフラセキュリティ庁), ONCD(国家サイバー長官室) などが、同時に以下のような共同声明を出したんだ。

* Joint Statement from ONCD, NSA, and CISA on Recent Advances in Cryptographic and Cybersecurity Capabilities  
  * [https\://www\.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662453/joint-statement-from-oncd-nsa-and-cisa-on-recent-advances-in-cryptographic-and/](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662453/joint-statement-from-oncd-nsa-and-cisa-on-recent-advances-in-cryptographic-and/)

&nbsp;

要するに「AI によって暗号解読が進むかもしれないから、業界は PQC 移行を早めてね」っていうものだ。

なので、最初は 1 個目の話が本当で、 ML-KEM が破られたんだとか、いやいや RSA が既に解読されてるに違いないとか、 P=NP が証明されて世界滅亡のカウントダウンだとか、色々な憶測を呼んだ。

でも、この時点では「具体的に何かが破られた」みたいな話はしてないし、「すぐに影響が出る」みたいな話でもないっぽかった。

&nbsp;

ところが、今度は OpenAI と Anthropic から共同声明が出たんだ。

* 暗号技術の最近の進展に関する OpenAI と Anthropic の共同声明 \| OpenAI  
  * [https\://openai.com/ja-JP/index/joint-statement-recent-advances-cryptography/](https://openai.com/ja-JP/index/joint-statement-recent-advances-cryptography/)

で、この中で少しだけはっきりしたんだけど

- 一部の暗号技術に弱点があることを、それぞれ独立に発見した  
- NIST の PQC (つまり ML-KEM)には影響しない  
- 一般への脅威はすぐにはないけど、移行は進めたほうが良い  
- 政府の 12/2 の共同声明はこれに関連する  
- 1 の格子暗号の論文とは無関係

つまり、 1 とは関係ないけど、もっとちゃんと不味そうなのが見つかり、政府に報告して、政府が声明を出したと。

1 がややこしんだよな。

# 破られたの？

ところが、ここでも「何がどう破られたのか」みたいなのは、全くわからないんだよね。

でも、同じく 12/2 \~ 3に、多くの企業が続々と「PQC 移行を前倒しにする」といった内容の声明をどんどん出す。

* Google  
  * [https\://blog.google/innovation-and-ai/technology/safety-security/post-quantum-cryptography-statement/](https://blog.google/innovation-and-ai/technology/safety-security/post-quantum-cryptography-statement/)  
* AWS  
  * [https\://aws.amazon.com/jp/blogs/security/accelerating-the-adoption-of-post-quantum-cryptography/](https://aws.amazon.com/jp/blogs/security/accelerating-the-adoption-of-post-quantum-cryptography/)  
* Mozilla  
  * [https\://blog.mozilla.org/en/mozilla/post-quantum-transition/](https://blog.mozilla.org/en/mozilla/post-quantum-transition/)  
* &nbsp;  
* 他 10 社くらい？

そして、 Cloudflare の CEO は X に以下のようにポストした

\> これを無視しないでください。軽く見ないでください。

\> はい、私たちは何らかの説明を受けました。はい、これは重大な問題です。

\> いいえ、まだすべての詳細をお伝えすることはできません。

\> しかし、暗号化システムをポスト量子（もしかするとポストAIと呼ぶほうが適切かもしれません）の基準に移行することは急務です。

[https\://x.com/eastdakota/status/2128329678633287903](https://x.com/eastdakota/status/2128329678633287903)

&nbsp;

リプに対して、こうも言っている。

\> RSAまたは楕円曲線暗号を使用するものはすべて想定してください。

&nbsp;

え？じゃあマジじゃん？

だから、 ML-KEM が破られたんじゃなくて ML-KEM 以外の何かに、深刻な何かが見つかったことは確定っぽい。

ところがやっぱり、具体的な話は公式には出てこない。何が隠されているのか、詮索合戦がまた始まる。

&nbsp;

この懐疑に反応して、翌 12/3 にビットコインが下落したのも、ビットコインが暗号化技術の上に成り立ってて、もし破られるとウォレットの鍵を盗まれるかもしれないから。

* ビットコイン15%急落、5万ドル割れ迫る　AIの暗号解読リスク浮上 \- 日本経済新聞  
  * [https\://www\.nikkei.com/article/DGXZQOGN03CVL0T01C26A2000000/](https://www.nikkei.com/article/DGXZQOGN03CVL0T01C26A2000000/)

&nbsp;

これらを受けて、例えば Coinbase の CEO は "Code Red" (US 企業が社内に出す緊急事態宣言)を出した。

* 暗号資産大手Coinbaseが「コードレッド」　耐量子暗号移行を最優先に……「自社も暗号資産も安全」とも強調 \- ITmedia NEWS  
  * [https\://www\.itmedia.co.jp/news/article/2612/04/2000003728/](https://www.itmedia.co.jp/news/article/2612/04/2000003728/)

&nbsp;

自社の預かってるコインを守るのもそうだけど、ビットコインって暗号システムの安全性の上に信頼されている価値だから、しくじると市場自体が終わっちゃうんだよね。

さて、どうなるか。

# P-256 なのか？

12/3 の米政府の声明には、以下のようなドキュメントがリンクされてたんだ。実務向けの技術的な補足って感じだね。

- Immediate Actions to Push Toward Post-Quantum  
  - [https\://media.defense.gov/2026/Dec/01/2004039413/-1/-1/0/CSA\_Immediate\_Actions\_Push\_Toward\_PQC.PDF](https://media.defense.gov/2026/Dec/01/2004039413/-1/-1/0/CSA_Immediate_Actions_Push_Toward_PQC.PDF)

書かれてるのは「今の暗号化周りの設定を棚卸しして、見直そうね」ってことなんだけど、一部具体的な話もある。例えば

&nbsp;

\> 各システムが鍵の確立、署名、および証明書にどのアルゴリズムを使用しているかを記録し、特にCNSA 2.0またはCNSA 1.0で承認されていないアルゴリズム（例：DSA、ECDHまたはECDSA用のP-384またはP-521以外の楕円曲線、EdDSA、非推奨のディフィー・ヘルマン群、ペアリングベースの暗号）がないかを確認する。

&nbsp;

CNSA ってのは、NSA が推奨する暗号アルゴリズムのガイドライン。

最新は CNSA 2.0 だけど、今はまだ 1.0 が運用されている感じ。

この中で、 「P-384, 512 以外はやめようね」ってなってるよね。これは楕円曲線暗号に使う曲線の話で、一個前に「P-256」っていうちょっと古いやつがあるから、それはやめようって話。

で、早速業界の反応が始まった。

たとえば 12/3 Chrome のこれ。

* Accelerating Mozilla's post-quantum cryptography transition  
  * [https\://blog.mozilla.org/en/mozilla/post-quantum-transition/](https://blog.mozilla.org/en/mozilla/post-quantum-transition/)

で、 ECDSA P-256 (secp256r1) の署名を使っている認証局は、 2027/3/15 をもって信用しなくなりますよと。

3/15 って、3 ヶ月後じゃん \!? そんなすぐ移行できるの?

調べてみると、古いとはいえ 27.5% とそれなりにある。

* Chrome P-256 CA distrust: which CAs, 27.5% of certs \| ctlogs.dev  
  * [https\://ctlogs.dev/blog/post-quantum-tls-certificates](https://ctlogs.dev/blog/post-quantum-tls-certificates)

一方、 Google は CA 側もやってるんだけど、この GTS (Google Trusted Service)も、移行のプランを前倒しした。

* December 2026 \- Issuing CA Defaults and Cryptographic Updates  \|  Public Key Infrastructure  
  * [https\://developers.google.com/public-key-infrastructure/updates/december2026-issuing-ca-defaults](https://developers.google.com/public-key-infrastructure/updates/december2026-issuing-ca-defaults)

同じく 2027/3/15 までに P-256 は全部失効し、新規発行も停止していくぽい。

&nbsp;

で、ここらへんから、やっぱり P-256 をはじめとする楕円曲線暗号がやられたっぽいな？という風潮に。

ただ、これも「そもそも非推奨になりつつある暗号方式を、ちゃんと移行してこうね」っていう話で、「P-256 がやられたぞ！」という発表は誰もしてないから、なんとも釈然としないんだよね。

&nbsp;

# で、どうすんの？

ただまあ、ゴール自体は明確で「耐量子暗号に移行する」なんだ。

今までは「量子コンピュータが来たら今の暗号化が破られるかもしれないから、破りにくい新しい暗号を作ろう」っていうのを PQC としてやってきた。

でも今は、「AI が古めの暗号を解き始めたかもしれない、新しいのに移行しよう。ここでも PQC が使える。」っていう文脈にシフトしたんだ。

量子コンピュータが来るよりも前に、 AI のせいで PQC 移行がすすむのは、ちょっとおもしろいよね。

&nbsp;

で、ちょうど NIST が "ML-KEM" や "ML-DSA"  を採用したし、 CA については Markle Tree Certificate (MTC) っていう仕様がもうある。

そっちに移行しよう！っていうのをやってたけど、時間がかかるだろうなと思っていたが、そうも言ってらんないから、みんな急ごう！っていうのが、今騒がれていることなんだね。

&nbsp;

ただ、実はできたばかりの "ML-KEM" も、完全に「破れない」と保証があるわけじゃないんだ。みんなでしっかり審査してテストしたけど、実際のところ悪魔の証明みたいなところあるしね。

なので、最近は「ハイブリッド方式」っていう、例えば X25519 と ML-KEM を組み合わせるみたいな方式があり、どっちかが破られてもすぐには危殆化しにくいっていうことで、使われてることも増えたよ。こういう事態がおきたときに、少しは猶予を稼げるかもしれないしね。

&nbsp;

# こんなことしょっちゅう起こってもなぁ...

いやー気持ちはわかる。

ちょっと前に eMudlha のせいで、証明書の確認とかスゲー大変だったよね。

時代が時代だけに、暗号化っていたるところでされてるからね。

&nbsp;

で、こういうことが起こると、「自分で暗号化をする」っていうのは、結構負荷が高いことって気づくわけだ。

例えば、自分で鍵を作り、 Let's Encrypt に証明書を依頼し、 Nginx を立てて HTTPS を提供するよりも、 Cloudflare を手前に立てた方が楽だよね。

暗号化も鍵の管理も、証明書の生成も全部 Cloudflare がやってくれる。そうすれば、暗号化スイートを切り替えるのも、証明書を失効する対応も、全部まかせられる。常に最新の実装で推奨の構成をしてくれるから、こういうことが起こっても、寝てる間に対応が終わるんだ。

&nbsp;

他にも SSH を自分でしない、 Private CA を自分で立てない、みたいなことは、ソリューションを選ぶと色々工夫できるんだよね。

&nbsp;

暗号化が重要で、そこを攻撃するインセンティブも高い今は、「自分でうかつに暗号化しない」でプロに任せるってのは、いい生存戦略なんだよねぇ。