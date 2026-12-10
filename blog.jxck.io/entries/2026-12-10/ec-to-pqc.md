# [pqc][crypto][security] AI 時代の「暗号化」の危機と、急がれる PQC 移行

先週から「AI が暗号化を破ったかもしれない」「PQC への移行が急がれる」などと話題になっている。

何が起こったのか?どれが破られたのか? 確かなことは全く公開されていないが、断片から推測される情報が色々ある。

一方、移行を前倒しするという方針自体は、事実上の合意事項となった。

AI が未解決の問題領域まで手を伸ばしたこの時代、「暗号通信」を安全に運用することは、非常に難しくなった。

この記事は、[サイバーセキュリティアドベントカレンダー](https://qiita.com/advent-calendar/2026/cyber-security-by-jxck) 5 日目である。


## 暗号が破られるとは?

そもそも「暗号が破られた」とはどういうことだろうか?

我々が日常的に使っている暗号化には、大きく 2 つのフェーズがある。

Alice と Bob が暗号通信をしたければ、2 人は同じ鍵を使ってメッセージを暗号化すれば良い。

これを「共通鍵暗号」と言い、"AES" が業界標準として使われている。

しかし「Alice と Bob はどうやってその鍵を共有するのか?」という問題が出る。

そこで、「Alice と Bob だけが同じ鍵を共有できるが、間で盗み見ている Eve には鍵がわからない」という方式を用いて「鍵交換」を行う。

ここに使われるのが「公開鍵暗号方式」で、RSA などが出てくる場面だが、今はもうかなり種類がある。

- RSA: 素因数分解の難しさを使う鍵交換
- ECDHE: 楕円曲線の離散対数問題を使う鍵交換
- ML-KEM: 格子暗号という理論を使う鍵交換

どれも共通して「計算は簡単だが、逆算は難しい」という性質をもとにしているため、「逆も非常に速く計算できてしまった」ということがあると、前提が崩壊してしまう。

特に危ういのが RSA だ。「大きな素数を 2 つ掛けるのは一瞬だが、因数分解は大変」という性質は、コンピュータが速くなると解けてしまうため、掛ける素数を大きくすることで対応してきた。

しかし、量子コンピュータは、RSA や ECDHE が基本とする問題を「今までと比較にならないくらい速く解いてしまうかもしれない」ということがわかっているのだ。

そのため、「量子コンピュータが来ても簡単には解けない方式」として ML-KEM が開発された。こうした量子コンピュータ耐性のある暗号方式は、PQC(Post-Quantum Cryptography) と呼ばれる。

「量子コンピュータが実用化される前に PQC に移行しよう。大体 2035 年くらいだろう。」というのが大まかな見立てで、ML-KEM が米国の NIST の標準に採用されたのが 2024 年なので、今まさに世界が移行中という状況だ。

AES の方はどうか?というと、量子コンピュータが実現したら「探索範囲は減らせる」ことがわかっているが、すぐに危殆化するわけではないとされ、鍵交換の移行の方が優先されている。


## PQC 移行の声明

ここ 2 週間ほど、それが話題になっている。

非常にわかりにくいというか、ややこしいのだが、時期的に 2 つの話が同時に起こった。

1 個目は 11/30 に Anthropic が発表した、AI を使った格子暗号の研究だ。

- https://github.com/anthropics/formal-math/tree/main/lattices

これは、PQC である ML-KEM の方を破ったかのように出てきた。

しかし、よく見ると結果は理論上のもので、リポジトリ自身にも「ML-KEM のパラメータに対しては実用的ではない」と書かれており、みんなが肩透かしを食らった。そのため、こちらは無視して良い。

ところが、その 2 日後の 12/2 に、NSA(国家安全保障局), CISA(サイバーセキュリティ・インフラセキュリティ庁), ONCD(国家サイバー長官室) が、以下のような共同声明を出した。

- Joint Statement from ONCD, NSA, and CISA on Recent Advances in Cryptographic and Cybersecurity Capabilities
  - https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662453/joint-statement-from-oncd-nsa-and-cisa-on-recent-advances-in-cryptographic-and/

要するに「米国の AI 企業から、暗号通信に影響する発見が報告された。すぐ脅威になるものではないが、業界は PQC 移行を早めてほしい」というものだ。「具体的に何が破られたのか」という話はしておらず、「すぐに広範な影響が出る」という話でもなかった。

そのため、最初は 1 個目の話が本当で ML-KEM が破られたのだとか、いやいや RSA が既に解読されているに違いないとか、P=NP が証明されて世界滅亡のカウントダウンだとか、様々な憶測を呼んだ。

ところが、12/5 には OpenAI と Anthropic から共同声明が出た。

- 暗号技術の最近の進展に関する OpenAI と Anthropic の共同声明 | OpenAI
  - https://openai.com/ja-JP/index/joint-statement-recent-advances-cryptography/

この中で少しだけはっきりしたのが、以下だ。

- 一部の暗号技術に弱点があることを、それぞれ独立に発見した
- NIST の PQC 標準 (つまり ML-KEM) には影響しない
- 一般への脅威はすぐにはないが、PQC 移行は進めた方が良い
- 政府の 12/2 の共同声明はこれに関連する
- 1 個目の格子暗号の論文とは無関係

つまり、1 個目とは比較にならない本当の脅威が見つかり、政府に報告した結果、前述の声明が出たということだ。

同じく 12/2 ~ 3 に、政府の声明を受け、多くの企業から「PQC 移行を前倒しする」といった内容の声明が続いた。

- Google
  - https://blog.google/innovation-and-ai/technology/safety-security/post-quantum-cryptography-statement/
- AWS
  - https://aws.amazon.com/jp/blogs/security/accelerating-the-adoption-of-post-quantum-cryptography/
- Cloudflare
  - https://blog.cloudflare.com/project-quantum-leap/
- Mozilla
  - https://blog.mozilla.org/en/mozilla/post-quantum-transition/
- Let's Encrypt
  - https://letsencrypt.org/2026/12/03/crypto-algorithms.html
- Cisco
  - https://blogs.cisco.com/security/ai-just-stress-tested-post-quantum-cryptography-dont-pause-accelerate
- etc

ちなみに、今日に至るまで日本の国家サイバー統括室からは、なんの声明も出ていない。


## 何が破られたのか?

Cloudflare の CEO は X に以下のようにポストした。

> Do not ignore this. Do not underestimate it.
> Yes, we were briefed on something. Yes, it's a big deal.
> No, we can't give you all the details yet.
> But it is urgent to move encrypted systems to post-quantum
> (maybe more appropriately called post-AI) standards.
> これを無視しないでください。軽く見ないでください。
> はい、私たちは何らかの説明を受けました。
> はい、これは重大な問題です。
> いいえ、まだすべての詳細をお伝えすることはできません。
> しかし、暗号化システムをポスト量子(もしかするとポスト AI と呼ぶ方が適切かもしれません)
> の基準に移行することは急務です。
>
> --- https://x.com/eastdakota/status/2128329678633287903

リプライに対して、こうも言っている。

> Assume anything that uses RSA or Elliptic Curve cryptography.
> RSA または楕円曲線暗号を使用するものはすべて想定してください。

情報共有を受けている人間が、開示もできない情報について、このように不安を煽るような形で投稿するのは、非常に良くない。

そしてやはり、具体的な話は公式には出てこないため、詮索合戦が始まる。

この懐疑に反応して、翌 12/3 にビットコインが下落した。ウォレットを盗まれると戻ってこないため、現金への退避が加速したようだ。

- ビットコイン 15%急落、5 万ドル割れ迫る AI の暗号解読リスク浮上 - 日本経済新聞
  - https://www.nikkei.com/article/DGXZQOGN03CVL0T01C26A2000000/

これを受け、Coinbase の CEO は "Code Red" (US 企業の社内緊急事態宣言) を出した。

- 暗号資産大手 Coinbase が「コードレッド」 耐量子暗号移行を最優先に……「自社も暗号資産も安全」とも強調 - ITmedia NEWS
  - https://www.itmedia.co.jp/news/article/2612/04/2000003728/

自社の預かっているコインを守るのもそうだが、ビットコインそのものの信用が暗号システム上に成り立っているため、ここが危殆化すると価値そのものが毀損し、市場が崩壊してしまう。

暗号が破られると困るのは、通信だけではないのだ。


## P-256 なのか?

12/2 に NSA は、以下のようなドキュメントも公開している。実務向けの技術的な補足といった位置づけだ。

- Immediate Actions to Push Toward Post-Quantum
  - https://media.defense.gov/2026/Dec/01/2004039413/-1/-1/0/CSA_Immediate_Actions_Push_Toward_PQC.PDF

書かれているのは「今の暗号化周りの設定を棚卸しして、見直そう」ということだが、一部具体的な話もある。例えば以下だ。

> Record which algorithms each system uses for key establishment, signatures, and certificates,
> particularly checking for algorithms not approved in CNSA 2.0 or CNSA 1.0
> (e.g., DSA, elliptic curves other than P-384 or P-521 for ECDH or ECDSA, EdDSA,
> deprecated Diffie-Hellman groups, pairing-based cryptography).
> 各システムが鍵の確立、署名、および証明書にどのアルゴリズムを使用しているかを記録し、
> 特に CNSA 2.0 または CNSA 1.0 で承認されていないアルゴリズム
> (例:DSA、ECDH または ECDSA 用の P-384 または P-521 以外の楕円曲線、EdDSA、
> 非推奨の DH 群、ペアリングベースの暗号)がないかを確認する。

CNSA とは、NSA が国家安全保障システム(NSS)向けに定めている暗号ガイドラインだ。最新は CNSA 2.0 だが、今はまだ 1.0 が運用されている。

CNSA 1.0 の中で、楕円曲線は既に "P-384" だけに絞られている。今回の文書は "P-521" も許容しているが、どちらにせよ "P-256" は、NSS 向けには既に推奨ではない選択だったのだ。

これに対して、業界の対応が次々アナウンスされる。

例えば Google は CA とブラウザを両方持っているが、この両方で PKI の対応をアナウンスした。

- Keeping HTTPS Connections Safe in Chrome
  - https://blog.google/security/keeping-https-connections-safe-in-chrome/
- December 2026 - Issuing CA Defaults and Cryptographic Updates | Public Key Infrastructure
  - https://developers.google.com/public-key-infrastructure/updates/december2026-issuing-ca-defaults

内容は以下だ。

- ブラウザ(Chrome) は、ECDSA P-256 (secp256r1) を使う認証局を、2027/3/15 をもって信用しなくなる。
- CA(Google Trust Services) は、2027/3/15 までに 自社の P-256 の中間 CA 証明書をすべて失効させる

調べてみると、11 月に発行された証明書のうち、P-256 の鍵を持つ CA が発行したものは 27.5% と、それなりにある。

- Chrome P-256 CA distrust: which CAs, 27.5% of certs | ctlogs.dev
  - https://ctlogs.dev/blog/post-quantum-tls-certificates

既に関連する CA などとは連携しているというが、3 ヶ月しかないため、かなり急ピッチと言える。

このあたりから、「やはり P-256 をはじめとする楕円曲線暗号がやられたのではないか」という風潮になった。

ただ、これも「そもそも非推奨になりつつある暗号方式を、ちゃんと移行していこう」という話であり、「P-256 がやられた」という公式の発表もないため、なんとも釈然としない。

わかっているのは、前倒しが必要なくらいの何かが AI によって起こっており、その対応は非常にタイトなスケジュールでおりてくるということだ。


## 量子コンピュータ無き耐量子暗号への移行

今までは「量子コンピュータが来たら今の暗号化が破られるかもしれないから、破りにくい新しい暗号を作ろう」というのを PQC としてやってきた。

しかし今は、「AI が今使われている暗号の一部を解き始めたかもしれない、新しいものに移行しよう。ここでも PQC が使える。」という文脈にシフトした。

これまで「量子コンピュータの実用化」も「PQC への移行」も、それなりに時間がかかるだろうとされていた。

しかし、量子コンピュータはまだ来ていないのに、AI のせいで「PQC への移行が今すぐ必要」になってしまったのだ。

NSA の CNSA 2.0 のロードマップでは、以下のようになっていた。

- Q: What timeframe information can NSA provide for adoption of CNSA 2.0?
  - https://www.nsa.gov/Portals/75/documents/CNSA%20Suite%20documents%2009-2026/CSI_CNSA_2.0_FAQ_.pdf
- 2026 年末: 新規調達は PQC 対応が必須
- 2030 年末: PQC をサポートできない機器を段階的に廃止
- 2031 年末: PQC の使用を原則必須化
- 2035 年: 完全移行完了

また NIST は、この廃止を前倒しする積極的なスケジュールを近日公開するとしている。

- NIST Statement on Implications of Recent Research on Cryptographic Security | NIST
  - https://www.nist.gov/pqc/nist-statement-implications-recent-research-cryptographic-security

「といっても期限までまだあるから、今急ぐ必要はないのでは?」と思うかもしれないが、そうではない。

暗号の世界では **Harvest Now, Decrypt Later** (HNDL) という脅威がある。要するに「今は解読できないデータだが、取っておいて、解読できるようになってから解く」という、シンプルだが無視できない手法だ。

移行を後ろ倒しすると、脅威アクターが Harvest できるチャンスを増やすことになる。

そして今、楕円曲線を使っているデータを取っておけば、近い将来開けるチャンスがあるかも、と脅威アクター側が期待できるボーナスタイムに入っているのだ。

現実的には、2027, 2028 年が PQC への一大移行の年となるのだろう。


## 日本の PQC

ちなみに、日本も諸外国の動向を見て、それをほぼ真似た移行期限を掲げている。

- 政府機関等における耐量子計算機暗号(PQC)への移行について(中間とりまとめ)
  - https://www.cas.go.jp/jp/seisaku/pqc/pdf/report_202511.pdf
  - 「原則として、2035 年を目処に、耐量子計算機暗号(PQC)へ移行を行うこととする。」

ところが前述の通り、今回の一連の流れの中で、PQC 移行の旗振り役である「国家サイバー統括室」からは、なんの声明も出ていない。

米国の企業は、政府と連携して声明の準備をしていただろう。そして、政府は OpenAI と Anthropic からの報告を受けて今回の声明に至った。

日本が事前にどこまで連携できていたかは、公表資料からはわからない。かといって「米国が声明を出したので、日本もとりあえず出します」と便乗するにも、準備が必要になる。

国家サイバー統括室が掲げていた、同盟・同志国との「顔の見える関係」は、まだ築けていないのかもしれない。

この先、こうした差が、致命的な出遅れを引き起こさないことを願いたい。


## Outro

次回は、具体的に暗号方式を PQC に移行していく上で、やるべきことと注意点をまとめる。