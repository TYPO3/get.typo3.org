document.addEventListener("DOMContentLoaded", function() {
    const form = document.getElementById('js-composer-helper-form');
    const allComposerPackages = document.querySelectorAll('[data-composer-helper-package="true"]');

    vanillaAjaxForm(form);

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        vanillaAjaxForm(form);
        return false;
    });

    bundlePackages(allComposerPackages);
});

const bundlePackages = function(allComposerPackages) {
    const form = document.getElementById('js-composer-helper-form');
    form.addEventListener('click', function(e) {
        if (!e.target.matches('.js-composer-helper-toggle-packages')) return;
        const packages = JSON.parse(e.target.dataset.packages);
        uncheckAll(allComposerPackages);

        const versionSelect = document.querySelector('[data-composer-helper-version="true"]');
        let majorVersion = null;
        if (versionSelect && versionSelect.value) {
            const match = versionSelect.value.match(/^\^(\d+)/);
            if (match) {
                majorVersion = parseInt(match[1], 10);
            }
        }

        Object.keys(packages).forEach(packageName => {
            const versions = packages[packageName];
            if (Array.isArray(versions) && majorVersion !== null && !versions.includes(majorVersion)) {
                return;
            }
            const input = document.querySelectorAll('input[name="form[' + packageName + ']"]')[0];
            if (input) {
                input.checked = true;
                input.parentElement.classList.add('active');
            }
        });
    });
};
const uncheckAll = function(elementArray) {
    Array.from(elementArray).forEach(element => {
        element.checked = false;
        element.parentElement.classList.remove('active');
    })
};

const vanillaAjaxForm = function(form) {
    const formData = new FormData(form);
    const action = form.getAttribute('action') || '';
    const xhr = new XMLHttpRequest();
    xhr.open('POST', action);
    xhr.send(formData);
    xhr.onreadystatechange = function() {
        const DONE = 4;
        const OK = 200;
        if(xhr.readyState === DONE) {
            if(xhr.status === OK) {
                const response = JSON.parse(xhr.responseText);
                let outputContainerWrapper = document.getElementsByClassName('js-composer-helper-console')[0];
                let outputContainer = document.getElementsByClassName('js-composer-helper-packages')[0];
                outputContainer.innerHTML = '';

                const allComposerPackages = document.querySelectorAll('[data-composer-helper-package="true"]');
                hideAll(allComposerPackages);

                Object.keys(response.status).forEach(composerPackage => {
                    if(typeof response.status[composerPackage] === "boolean") {
                        const input = document.querySelectorAll('input[name="form[' + composerPackage.replace('/', '-') + ']"]')[0];
                        input.parentElement.parentElement.classList.remove('d-none');
                    }
                });

                outputContainerWrapper.classList.add('d-none');
                if (response.status['composer_packages']) {
                    outputContainer.insertAdjacentText('beforeend', response.status['composer_packages'])
                    outputContainerWrapper.classList.remove('d-none');
                }

            } else {
                console.error('Composer Helper Error: ' + xhr.status + ' - ' + xhr.statusText);
            }
        }
    };
};

const hideAll = function(elementArray) {
    Array.from(elementArray).forEach(element => {
        element.parentElement.parentElement.classList.add('d-none');
    })
};


/**
 * This event is assigned via the onChange attribute since bootstraps data-toggle for checkbox buttons suppresses the change event
 */
const checkboxChangeEvent = function() {
    const form = document.getElementById('js-composer-helper-form');
    vanillaAjaxForm(form);
};
