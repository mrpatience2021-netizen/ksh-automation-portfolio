(function (global) {
  'use strict';

  function createPhotoHotspotViewer(container, spotsListEl) {
    let activeSpotIndex = 0;
    let currentDevice = null;

    function selectSpot(idx) {
      activeSpotIndex = idx;
      if (!currentDevice) return;
      const pins = container.querySelectorAll('.hotspot-pin');
      pins.forEach(function (pin, i) {
        pin.classList.toggle('is-active', i === idx);
        pin.setAttribute('aria-pressed', i === idx ? 'true' : 'false');
      });

      const items = spotsListEl ? spotsListEl.querySelectorAll('.spot-item') : [];
      items.forEach(function (item, i) {
        item.classList.toggle('is-active', i === idx);
      });

      const callout = document.getElementById('hotspot-callout') || container.querySelector('.hotspot-callout');
      const spot = currentDevice.hotspots[idx];
      if (callout && spot) {
        callout.innerHTML =
          '<span class="callout-num">' + (idx + 1) + '</span>' +
          '<div class="callout-body">' +
          '<strong>' + spot.title + '</strong>' +
          '<span>' + spot.detail + '</span>' +
          '</div>';
      }
    }

    function renderDevice(device) {
      currentDevice = device;
      activeSpotIndex = 0;
      if (!device || !container) return;

      const img = container.querySelector('.device-photo-img');
      if (img) {
        img.src = device.photo;
        img.alt = device.nameKr + ' 실물 사진';
      }

      const tag = container.querySelector('.photo-us-tag');
      if (tag) {
        tag.textContent = device.usName + ' · ' + device.panelZone;
      }

      const pinsLayer = container.querySelector('.hotspot-pins-layer');
      if (pinsLayer) {
        pinsLayer.innerHTML = '';
        device.hotspots.forEach(function (hs, idx) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'hotspot-pin' + (idx === 0 ? ' is-active' : '');
          btn.style.left = hs.x + '%';
          btn.style.top = hs.y + '%';
          btn.textContent = String(idx + 1);
          btn.setAttribute('aria-label', (idx + 1) + '번 포인트: ' + hs.title);
          btn.addEventListener('click', function () {
            selectSpot(idx);
          });
          pinsLayer.appendChild(btn);
        });
      }

      if (spotsListEl) {
        spotsListEl.innerHTML = '';
        device.hotspots.forEach(function (hs, idx) {
          const row = document.createElement('button');
          row.type = 'button';
          row.className = 'spot-item' + (idx === 0 ? ' is-active' : '');
          row.innerHTML =
            '<span class="spot-num">' + (idx + 1) + '</span>' +
            '<span class="spot-text"><strong>' + hs.title + '</strong> — ' + hs.detail + '</span>';
          row.addEventListener('click', function () {
            selectSpot(idx);
          });
          spotsListEl.appendChild(row);
        });
      }

      selectSpot(0);
    }

    return { renderDevice, selectSpot };
  }

  global.createPhotoHotspotViewer = createPhotoHotspotViewer;
})(window);
