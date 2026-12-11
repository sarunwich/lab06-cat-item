const scene = document.querySelector('a-scene');
const message = document.querySelector('#message');

const state = { catSeen: false, itemSeen: false, dogSeen: false };
const power = { cat: false, dog: false };

const animals = {
    cat: {
        motion: document.querySelector('#cat-motion'),
        ring: document.querySelector('#power-ring'),
        powerColor: '#ffd04e'
    },
    dog: {
        motion: document.querySelector('#dog-motion'),
        ring: document.querySelector('#dog-power-ring'),
        powerColor: '#4ecdc4'
    }
};

function shouldPowerCat() {
    return state.catSeen && state.itemSeen;
}

function shouldPowerDog() {
    return state.dogSeen && state.itemSeen;
}

function setPower(animal, nextPowered) {
    if (power[animal] === nextPowered) return;
    power[animal] = nextPowered;
    const { motion } = animals[animal];

    if (nextPowered) {
        motion.setAttribute('animation__power', {
            property: 'position',
            from: '0 0 0',
            to: '0 0.12 0',
            dur: 420,
            dir: 'alternate',
            loop: true,
            easing: 'easeInOutSine'
        });
    } else {
        motion.removeAttribute('animation__power');
        motion.setAttribute('position', '0 0 0');
    }
}

function updateRings() {
    const together = state.catSeen && state.dogSeen;

    for (const animal of ['cat', 'dog']) {
        const { ring, powerColor } = animals[animal];
        // Red takes priority whenever both animal cards are tracked.
        ring.setAttribute('material', 'color', together ? '#ff0000' : powerColor);
        ring.setAttribute('visible', together || power[animal]);
    }
    message.classList.toggle('together', together);
    return together;
}

function render() {
    document.querySelector('#cat-status').textContent = state.catSeen ? 'พบแล้ว' : 'ยังไม่พบ';
    document.querySelector('#item-status').textContent = state.itemSeen ? 'พบแล้ว' : 'ยังไม่พบ';
    document.querySelector('#dog-status').textContent = state.dogSeen ? 'พบแล้ว' : 'ยังไม่พบ';

    setPower('cat', shouldPowerCat());
    setPower('dog', shouldPowerDog());
    const together = updateRings();
    message.classList.toggle('powered', power.cat || power.dog);

    if (power.cat && power.dog) {
        message.textContent = 'พบทั้งสามใบ · แมวและหมาได้พลัง พร้อมวงแหวนสีแดง!';
    } else if (power.cat) {
        message.textContent = 'แมวได้พลังแล้ว!';
    } else if (power.dog) {
        message.textContent = 'หมาได้พลังแล้ว!';
    } else if (together) {
        message.textContent = 'พบแมวและหมาพร้อมกัน · แสดงวงแหวนสีแดง!';
    } else if (state.catSeen) {
        message.textContent = 'แมวรอไอเท็ม · ขยับการ์ดปลาเข้ากล้อง';
    } else if (state.dogSeen) {
        message.textContent = 'หมารอไอเท็ม · ขยับการ์ดปลาเข้ากล้อง';
    } else if (state.itemSeen) {
        message.textContent = 'พบไอเท็ม · ส่องการ์ดแมวหรือหมา';
    } else {
        message.textContent = 'ส่องการ์ดแมว หมา หรือการ์ดปลา';
    }
}

function watchTarget(target, key) {
    target.addEventListener('targetFound', () => {
        state[key] = true;
        render();
    });
    target.addEventListener('targetLost', () => {
        state[key] = false;
        render();
    });
}

watchTarget(document.querySelector('#cat-target'), 'catSeen');
watchTarget(document.querySelector('#item-target'), 'itemSeen');
watchTarget(document.querySelector('#dog-target'), 'dogSeen');

scene.addEventListener('arReady', render);
scene.addEventListener('arError', () => {
    message.textContent = 'เปิด AR ไม่ได้ · ตรวจสิทธิ์กล้องและพาธไฟล์ .mind';
    message.classList.remove('powered', 'together');
});
if (!window.isSecureContext) {
    message.textContent = 'เปิดผ่าน HTTPS หรือ localhost เพื่อใช้กล้อง';
}
