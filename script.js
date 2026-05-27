//localStorageに保存するときの名前//
const STORAGE_KEY = "nightCafeDiaryMemos";

//jQueryの書き方。HTMLの読み込みが終わってから中の処理を実行//
$(function () {
  renderMemos(); //ページを開いた瞬間にlocalStorageに保存ずみのメモを表示する//

  $("#saveBtn").on("click", function () { //id="saveBtn"のボタンがクリックされたときの処理//
    const title = $("#memoTitle").val().trim();
    const text = $("#memoText").val().trim();
    //入力値の値を取り出している。
    // .val()は入力された値を取得するjQueryの命令
    //.trim()は前後の余分な空白を消す


    if (title === "" || text === "") {
      showMessage("タイトルと日記メモを入力してください。");
      return;
    } //タイトルか本文が空白なら保存をしないというチェック。return;でここで処理を止められる

    
    //1件分の日記データを作っている
    //id は削除するときにどのメモか見分けるため。
    //createdAt は保存日時
    const memo = {
      id: Date.now(),
      title: title,
      text: text,
      createdAt: new Date().toLocaleString("ja-JP")
    };


    //保存済みのメモ一覧を取得して、新しいメモを先頭に追加しています。
    //unshift() は配列の最初に追加する命令です。
    const memos = getMemos();
    memos.unshift(memo);


    //ここがlocalStorageへの保存。
    //localStorageには文字列しか保存できないので、JSON.stringify() で配列を文字列に変えている。
    localStorage.setItem(STORAGE_KEY, JSON.stringify(memos));

    $("#memoTitle").val("");
    $("#memoText").val(""); //保存後に入力欄を空にする
    showMessage("日記を保存しました。");
    renderMemos(); //保存後に画面を更新して、新しいメモを一覧に表示する。
  });

  $("#clearBtn").on("click", function () { //入力欄だけを空にするボタンの処理。localStorageの中身は消さない
    $("#memoTitle").val("");
    $("#memoText").val("");
    showMessage("入力欄を空にしました。");
  });

  $("#deleteAllBtn").on("click", function () { //全て削除のボタン処理
    if (!confirm("保存した日記を全て削除しますか？")) { //本当に削除をして良いかの確認
      return; //キャンセルされたら、returnで削除しない
    } 

    localStorage.removeItem(STORAGE_KEY); //localStorageから保存データを丸ごと削除する。
    showMessage("保存した日記を全て削除しました。");
    renderMemos();
  });

  $("#memoList").on("click", ".deleteMemoBtn", function () { //個別の日記削除ボタンの処理。
    const deleteId = Number($(this).data("id")); //クリックされた削除ボタンが入っているidを取り出す。thisは「今クリックされたボタン」のこと。

    const remainingMemos = getMemos().filter(function (memo) { //削除したいid以外のメモだけを残す。filter()は条件に合うものだけを残す命令
      return memo.id !== deleteId;
    });

    localStorage.setItem(STORAGE_KEY, JSON.stringify(remainingMemos)); //削除後のメモ一覧をlocalStorageに保存しなおしている。
    showMessage("選んだ日記を削除しました。");
    renderMemos();
  });
});

function getMemos() { //localStorageからメモを取り出す関数
  const savedText = localStorage.getItem(STORAGE_KEY); //localStorageから保存データを取得。

  if (savedText === null) {
    return [];
  } //まだ何も保存されていない場合は、空の配列を返す。

  return JSON.parse(savedText); //localStorageから取り出した文字列を、JavaScriptの配列に戻す。
}

function renderMemos() { //メモ一覧を画面に表示する関数。
  const memos = getMemos();

  $("#memoCount").text(memos.length); //保存件数を表示しています。.text() は文字を入れるjQueryの命令。
  $("#memoList").empty(); //一度メモ一覧を空にする。これをしないと、表示が重複して増えてしまう。

  if (memos.length === 0) {
    $("#memoList").append('<p class="empty">まだ日記は保存されていません。</p>');
    return;
  } //メモが0件なら「まだ日記は保存されていません」と表示。

  memos.forEach(function (memo) { //保存されているメモを1件ずつ取り出して、画面にカードとして表示。
    const card = $("<article>").addClass("memo-card"); //JavaScriptでHTML要素を作っている。<article> を作って、memo-card というclassをつけている。
    const title = $("<h3>").text(memo.title);
    const date = $("<time>").text(memo.createdAt);
    const text = $("<p>").text(memo.text); //タイトル、日時、本文のHTMLを作っている。

    const deleteButton = $("<button>")
      .addClass("deleteMemoBtn")
      .attr("type", "button")
      .data("id", memo.id)
      .text("この日記を削除");
      //個別削除ボタンを作っている。.data("id", memo.id) で、そのメモのidをボタンに覚えさせている。

    card.append(title, date, text, deleteButton);
    $("#memoList").append(card); //作った部品をカードに入れて、そのカードを画面に追加している。
  });
}

function showMessage(text) {
  $("#message").text(text);
} //メッセージ表示用の関数。保存・削除・入力チェックの結果を画面に表示。