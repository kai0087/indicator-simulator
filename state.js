// js/state.js — アプリの状態（いま開いている工程・車型・選んでいるマス）
// （指示ビラ・レイアウトシミュレータ / MIT License）

let project = null;      // 1工程ぶん

let activeType = 'L4';   // 表示中の車型

let gridState = null;    // 表示中の1枚（project.sheets[activeType]）

let selectedCellIndex = 0;

let activeVar = 0;      // 表示中のバリエーション（0始まり）

let viewKeys = null;    // 閲覧モードで受け取った1枚のキー（通常は null）
