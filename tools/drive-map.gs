/**
 * Google Apps Script — Drive 에 올린 원본 파일들의 "경로 → 파일 ID" 표(drive-map.json)를 만든다.
 *
 * 1) https://script.google.com 에서 [새 프로젝트] → 이 코드를 통째로 붙여넣기
 * 2) 아래 ROOT_FOLDER_ID 에 업로드한 최상위 폴더 ID 를 넣기
 *    (폴더 주소 https://drive.google.com/drive/folders/XXXX 의 XXXX 부분)
 *    이 폴더 바로 아래에 `img` 와 `자료실` 폴더가 있어야 한다.
 * 3) 함수 buildDriveMap 선택 → [실행] → 권한 허용
 * 4) 실행 로그에 나온 JSON(또는 같은 폴더에 생긴 drive-map.json)을
 *    저장소의 drive-map.json 에 그대로 붙여넣고 커밋
 *
 * 각 파일은 "링크가 있는 모든 사용자 · 뷰어" 로 공유 설정된다(바로 다운로드에 필요).
 */
var ROOT_FOLDER_ID = '여기에_폴더_ID';
var SET_SHARING = true;

function buildDriveMap() {
  var root = DriveApp.getFolderById(ROOT_FOLDER_ID);
  var map = {};
  var count = 0;

  if (SET_SHARING) {
    try { root.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) { Logger.log('폴더 공유 설정 실패: ' + e); }
  }

  (function walk(folder, prefix) {
    var files = folder.getFiles();
    while (files.hasNext()) {
      var f = files.next();
      if (f.getName() === 'drive-map.json') continue;
      var path = (prefix + f.getName()).normalize('NFC');
      if (SET_SHARING) {
        try {
          if (f.getSharingAccess() !== DriveApp.Access.ANYONE_WITH_LINK) {
            f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
          }
        } catch (e) { Logger.log('공유 설정 실패: ' + path + ' — ' + e); }
      }
      map[path] = f.getId();
      count++;
    }
    var subs = folder.getFolders();
    while (subs.hasNext()) {
      var s = subs.next();
      walk(s, prefix + s.getName() + '/');
    }
  })(root, '');

  var sorted = {};
  Object.keys(map).sort().forEach(function (k) { sorted[k] = map[k]; });
  var json = JSON.stringify(sorted, null, 2);

  var old = root.getFilesByName('drive-map.json');
  while (old.hasNext()) old.next().setTrashed(true);
  var out = root.createFile('drive-map.json', json, 'application/json');

  Logger.log('파일 ' + count + '개 처리 완료. drive-map.json: ' + out.getUrl());
  Logger.log(json);
}
