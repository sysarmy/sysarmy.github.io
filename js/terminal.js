// sysarmy TUI terminal — fake Linux shell, no deps
(() => {
    const LANG = (document.documentElement.lang || 'es').toLowerCase().split('-')[0];
    const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const SOCIALS = [
        ['discord', 'https://sysar.my/discord'],
        ['slack', 'https://sysar.my/slack'],
        ['irc', 'https://web.libera.chat/#sysarmy'],
        ['meetup', 'https://www.meetup.com/sysarmy'],
        ['x/twitter', 'https://twitter.com/sysarmy'],
        ['youtube', 'https://youtube.com/sysarmyar'],
        ['instagram', 'https://instagram.com/sysarmy'],
        ['linkedin', 'https://www.linkedin.com/groups/4736196/'],
        ['github', 'https://github.com/sysarmy']
    ];

    const STRINGS = {
        es: {
            welcome: [
                'Bienvenido a sysarmy.',
                'Escribí `help` para ver los comandos. Esc para salir de la terminal.'
            ],
            notFound: (cmd) => `bash: ${cmd}: comando no encontrado`,
            pipes: 'bash: esta shell es barata, no soporta pipes ni redirecciones.',
            exitMsg: 'No podés irte, estás de guardia.',
            sudoMsg: 'visitante no está en el archivo sudoers. Este incidente será reportado.',
            verb: { rm: 'borrar', touch: 'crear', mkdir: 'crear el directorio', mv: 'mover', cp: 'copiar' },
            rofs: (cmd, verb, arg) => `${cmd}: no se puede ${verb} ${arg}: Sistema de archivos de solo lectura`,
            rmLines: [
                'rm: se eliminó /etc',
                'rm: se eliminó /var/log',
                'rm: se eliminó /home',
                'rm: se eliminó /backups',
                '…tranquilo, es joda. Aunque igual no hay backup.'
            ],
            rmDanger1: `rm: es peligroso operar recursivamente sobre '/'`,
            rmDanger2: 'rm: usá --no-preserve-root para anular esta protección',
            missingOperand: (cmd) => `${cmd}: falta un operando`,
            errNoSuch: 'No existe el archivo o el directorio',
            errPerm: 'Permiso denegado',
            errNotDir: 'No es un directorio',
            errIsDir: 'Es un directorio',
            lsAccess: (a) => `ls: no se puede acceder a '${a}': `,
            lsOpenDir: (a) => `ls: no se puede abrir el directorio '${a}': `,
            cdPrefix: 'bash: cd: ',
            histEmpty: 'bash: !!: no hay eventos en el historial',
            fortune: [
                'El problema está entre la silla y el teclado.',
                'Funcionaba en staging.',
                'Es un tema de DNS. Siempre es DNS.',
                'El backup existe. El restore es otro tema.',
                'Se cayó el monitoring, no el servicio. Probablemente.',
                '¿Probaste reiniciar? No, en serio, probaste?',
                'Eso lo tocó el que se fue en 2019. Nadie lo mantiene.',
                'El disco estaba al 99%. Siempre es el disco.',
                'El certificado venció un viernes. Como corresponde.',
                'Está documentado. En un ticket cerrado. De hace 4 años.',
                'No es un bug, es carga de trabajo distribuida.',
                'La reunión pudo ser un incidente de PagerDuty.'
            ],
            chips: ['help', 'ls -la', 'sysarmy birras', 'chapters', 'systemctl list-units', 'sueldos', 'vim ~/LEEME.txt', 'sudo ls'],
            chaptersLoading: 'consultando chapters.sysar.my…',
            chaptersError: 'falló la consulta a la API de chapters. Probá de nuevo.',
            chaptersEmpty: 'sin chapters todavía. El mundo es grande.',
            chaptersNoMatch: (q) => `no encontré ningún chapter que matchee "${q}". Probá \`chapters\` para ver todos.`,
            chaptersHeader: 'CHAPTERS REGISTRADOS',
            noChapterCta: '¿No hay chapter en tu ciudad? Armalo: escribinos a ',
            vimCtrlC: 'Escriba  :qa!  y pulse <Intro> para abandonar todos los cambios y salir de Vim',
            socials: SOCIALS,
            // vfs content
            readmeName: 'LEEME.txt',
            storeReadmeName: 'LEEME',
            leeme: [
                'LEEME — terminal falsa de sysarmy',
                '',
                'Esto es una shell de mentira sobre la página real:',
                'parece Linux, pero todo es de solo lectura.',
                'Jugá tranquilo, no podés romper nada (ya lo intentaron).',
                '',
                'Comandos para probar:',
                '  sysarmy --help        el CLI de la comunidad',
                '  ls ~/chapters         nodos locales (datos en vivo)',
                '  ls /dev/discord       canales destacados del discord',
                '  systemctl list-units  servicios de la comunidad',
                '  cat /etc/motd         el mensaje del día',
                '  fortune               sabiduría BOFH',
                '  vim ~/LEEME.txt       este archivo (salí con :q)',
                '',
                'Links:',
                { link: ['  discord', 'https://sysar.my/discord'] },
                { link: ['  meetup', 'https://www.meetup.com/sysarmy'] },
                { link: ['  tienda', 'https://tienda.sysarmy.com/'] },
                { link: ['  web', 'https://sysarmy.com/'] }
            ],
            tiendaReadme: [
                'Merch oficial de sysarmy y Nerdearla.',
                'Remeras (adulto y niño), stickers, gorras, herramientas y swag.',
                'Los chistes internos de tu equipo, ahora en algodón.',
                '',
                { link: ['tienda', 'https://tienda.sysarmy.com/'] }
            ],
            passwd: [
                'root:x:0:0:el que puede todo:/root:/bin/bash',
                'daemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin',
                'www-data:x:33:33:el que atiende el apache:/var/www:/usr/sbin/nologin',
                'sshd:x:74:74:privilege-separated ssh:/var/empty:/usr/sbin/nologin',
                'visitante:x:1000:1000:un sysadmin de guardia:/home/visitante:/bin/bash',
                'birra:x:1001:1001:se sirve el primer jueves:/tmp:/bin/birra',
                'nerd:x:1002:1002:organiza nerdearla:/home/nerd:/bin/zsh',
                'nobody:x:65534:65534:nadie, el más feliz de todos:/nonexistent:/usr/sbin/nologin'
            ],
            motd: 'sysarmy: el soporte de quienes dan soporte. Desde 2012, sin downtime emocional.',
            flag: 'no hay flag. y no la vas a leer igual.',
            backupFile: 'te lo dijimos. no hay backup.',
            osVersion: '2012 (birra)',
            syslog: [
                'Dec  6 03:12:01 sysarmy CRON[2041]: (root) CMD (/usr/local/bin/backup.sh # no corrió, obvio)',
                'Dec  6 07:44:12 sysarmy kernel: [51234.01] Out of memory: Killed process 1337 (reunion-de-status)',
                'Dec  6 09:03:55 sysarmy sshd[982]: Accepted publickey for visitante from 10.0.12.1 port 51234 ssh2',
                'Dec  6 09:04:01 sysarmy sshd[982]: pam_unix(sshd:session): session opened for user visitante',
                'Dec  6 10:15:33 sysarmy systemd[1]: adminbirras.service: Consumed 1.5L de birra.',
                'Dec  6 11:20:07 sysarmy kernel: [61200.70] EXT4-fs (sda1): mounted filesystem with ordered data mode',
                'Dec  6 12:00:00 sysarmy CRON[3110]: (visitante) CMD (echo "es viernes, no deployar")',
                'Dec  6 15:42:18 sysarmy systemd[1]: Starting Daily Birra Timer...',
                'Dec  6 18:59:59 sysarmy sshd[982]: pam_unix(sshd:session): session closed for user visitante',
                'Dec  6 19:00:00 sysarmy systemd-logind[401]: New session 42 of user visitante.'
            ],
            about: [
                'sysarmy es gente que trabaja en tecnología (o cerca), con intereses parecidos.',
                'Nos juntamos a compartir: online en Discord, Slack e IRC, y en persona en las AdminBirras y en Nerdearla.',
                'La comunidad la hacen quienes participan. Para sumarte alcanza con entrar y saludar.'
            ],
            aboutMore: 'Más: `man sysarmy`, `sysarmy social`, `sysarmy birras`.',
            nerdLines: [
                'Nerdearla: el evento de tecnología gratuito más grande de Hispanoamérica.',
                'Lo organiza esta misma comunidad. sysarmy es la comunidad, Nerdearla es el evento.'
            ],
            nerdSectionLink: 'ver la sección en esta página',
            nerdUrl: 'https://nerdearla.com/?utm_source=sysarmy',
            birrasLines: [
                'AdminBirras: el primer jueves de cada mes, desde las 19 hasta que nos echen.',
                'Sin charlas, sin slides, sin agenda: birras y gente del palo.',
                'Fecha y lugar se confirman en Meetup.'
            ],
            sueldosLine: 'La encuesta de sueldos IT más grande de Argentina.',
            podcastLine: 'No hay backup: el podcast mensual.',
            tiendaLine: 'Remeras, stickers, gorras, herramientas y swag de sysarmy y Nerdearla.',
            discordLine: 'El server de la comunidad: preguntas técnicas, laburo, off-topic y lo que venga.',
            ircLine: '#sysarmy en Libera.Chat (irc.libera.chat:6697, TLS). Sí, todavía usamos IRC.',
            discordMore: 'más: cat /dev/discord/<canal>',
            joinLabel: 'unite',
            contactLabel: 'Escribinos: ',
            // help / man
            groups: { core: 'coreutils', sys: 'sistema', otros: 'otros' },
            helpTip: '`sysarmy <sub>` o el sub solo (ej: birras). `man <cmd>` para más.',
            descs: {
                help: 'esta ayuda', ls: 'lista el contenido de directorios', cd: 'cambia de directorio',
                pwd: 'imprime el directorio actual', cat: 'imprime archivos', less: 'paginador (es cat, no te mientas)',
                more: 'paginador (es cat)', head: 'primeras líneas de un archivo', tail: 'últimas líneas de un archivo',
                echo: 'imprime sus argumentos', clear: 'limpia la pantalla', history: 'historial de comandos',
                alias: 'lista los alias', env: 'variables de entorno', whatis: 'descripción de una línea de un comando',
                man: 'páginas de manual', sysarmy: 'CLI de la comunidad',
                systemctl: 'controla los servicios de la comunidad', sudo: 'ejecutá comandos como root (suerte)',
                su: 'cambiá de usuario', rm: 'borra archivos (no)', touch: 'crea archivos',
                mkdir: 'crea directorios', mv: 'mueve archivos', cp: 'copia archivos', ping: 'mide latencia',
                top: 'procesos', htop: 'procesos', uname: 'info del kernel', whoami: 'quién sos',
                id: 'uid/gid', hostname: 'nombre del host', date: 'fecha y hora', uptime: 'tiempo arriba',
                fortune: 'sabiduría BOFH', exit: 'salir (no)', logout: 'salir (no)',
                vim: 'editor de texto (suerte)', vi: 'editor de texto', irssi: 'cliente de IRC',
                weechat: 'cliente de IRC', crontab: 'programa tareas de la comunidad', nano: 'editor',
                emacs: 'editor', git: 'control de versiones', apt: 'gestor de paquetes',
                curl: 'transfiere datos', wget: 'descarga archivos', ssh: 'conexión remota'
            },
            whatisNoArg: 'whatis: ¿qué querés que busque?',
            whatisSysarmy: 'sysarmy (7)          - comunidad de gente de sistemas, IT y afines',
            whatisNothing: 'nada apropiado.',
            aliasWord: 'alias de',
            manNoArg: '¿Qué página de manual querés?',
            manHeader: 'Manual de sysarmy',
            manName: 'NOMBRE',
            manNoEntry: (q) => `No existe entrada de manual para ${q}`,
            manSysarmy: [
                'SYSARMY(1)                    Manual de comunidad                   SYSARMY(1)',
                '',
                'NOMBRE',
                '       sysarmy - el soporte de quienes dan soporte',
                '',
                'SINOPSIS',
                '       sysarmy <subcomando> [args]',
                '',
                'DESCRIPCIÓN',
                '       Comunidad de personas que trabajan en sistemas, IT y afines.',
                '       Nació en 2012 para que nadie tenga que explicar solo por qué',
                '       se cayó prod. Meetups, encuestas, podcast, y Nerdearla.',
                '',
                '       Gente con intereses parecidos que se junta a compartir,',
                '       online (Discord, Slack, IRC) y en persona (AdminBirras).',
                '       La comunidad la hacen quienes participan.',
                '',
                'SUBCOMANDOS',
                '       ' + 'SUBS_PLACEHOLDER',
                '',
                'SYSARMY(1)                    Manual de comunidad                   SYSARMY(1)'
            ],
            sysUsage: 'uso: sysarmy <subcomando> [args]',
            sysSubsLabel: 'subcomandos: ',
            sysNoSub: (s) => `sysarmy: '${s}' no es un subcomando. Probá \`sysarmy --help\`.`,
            // units
            units: {
                'adminfest.service': { desc: 'la fiesta del día del sysadmin', sub: 'festejando' },
                'timeline.service': { desc: 'diez años de historia de la comunidad', sub: 'recordando' },
                'no-hay-backup.service': { desc: 'podcast mensual', sub: 'grabando' },
                'blog.service': { desc: 'novedades y artículos', sub: 'running' },
                'encuesta-sueldos.service': { desc: 'la encuesta de sueldos IT más grande de Argentina', sub: 'running' },
                'rotito.service': { desc: '¿está roto o soy yo?', sub: 'monitoreando' },
                'jobs.service': { desc: 'ofertas laborales', sub: 'contratando' },
                'petops.service': { desc: 'el juego de mantener vivo a un server', sub: 'sobreviviendo' },
                'bofhle.service': { desc: 'como el wordle, pero con comandos de linux', sub: 'adivinando' },
                'adminbirras.service': { desc: 'meetup el primer jueves de cada mes', sub: 'birreando' },
                'tienda.service': { desc: 'merch oficial', sub: 'vendiendo' },
                'chapters.service': { desc: 'nodos locales en varios países', sub: 'expandiendo' }
            },
            target: 'comunidad',
            restartSec: 'una birra',
            statusNoUnit: 'systemctl status: falta el nombre de la unidad',
            yearsWord: 'años',
            statusJoke: 'todo bajo control. más o menos.',
            sysUnsupported: (s) => `systemctl: '${s}' no está soportado en esta shell. Probá list-units o status.`,
            sudoPrompt: (u) => `[sudo] contraseña para ${u}: `,
            suPrompt: 'Contraseña: ',
            suFail: 'su: Fallo de autenticación',
            daysWord: 'días',
            envLang: 'es_AR.UTF-8',
            groupsWord: 'grupos',
            vim: {
                ro: '[solo lectura]', lines: 'líneas', bytes: 'bytes',
                isDir: 'es un directorio', newFile: '[nuevo archivo]', noName: '[Sin Nombre]',
                e45: "E45: la opción 'readonly' está activada (añada ! para forzar)",
                e45b: "E45: la opción 'readonly' está activada",
                e492: (c) => `E492: No es una orden del editor: ${c}`,
                insert: '-- INSERTAR --'
            },
            irssi: [
                'Conectando a irc.libera.chat:6697 (TLS)…',
                '-!- Bienvenido a la red Libera.Chat, visitante',
                '-!- visitante [~visitante@sysarmy] se unió a #sysarmy',
                '<root> otro más que entra preguntando por qué no anda el DNS',
                'Esto no es irssi de verdad. El canal sí:'
            ],
            crontabPerm: 'crontab: no tenés permiso para editar la crontab de la comunidad.',
            crontabBadOpt: (o) => `crontab: opción inválida -- '${o}'`,
            crontabUsage: 'uso: crontab -l | crontab -e',
            crontabComment: '# sí, ya sabemos que cron hace OR entre dom y dow. no nos escribas.',
            topMsg: 'top: no alcanza la memoria ni para correr top. Andá a htop.',
            htopMsg: 'htop: no está instalado. La comunidad corre a pedal y con vim.',
            nanoMsg: 'nano: no está instalado. Usá vim, como la gente.',
            emacsMsg: 'acá usamos vim. Vos debés estar perdido.',
            gitMsg: 'En la rama main. Nada para commitear: la comunidad se mantiene sola.',
            timelineLine: 'más de diez años de comunidad, commit por commit.',
            rotitoLine: 'Todorotómetro: el estado de clouds, ISPs, ARCA y servicios que usamos todos los días. ¿Está roto o soy yo?',
            adminfestLine: 'AdminFest: la fiesta que hacemos todos los años para el día del sysadmin, el último viernes de julio.',
            cocTitle: 'CÓDIGO DE CONDUCTA (resumen)',
            cocLines: [
                "Diálogo amigable y respetuoso, siempre.",
                "Respetamos la diversidad en todas sus formas.",
                "Nada de discriminar, excluir ni acosar.",
                "Quien se enoja pierde: contá hasta 1024.",
                "Somos profesionales: nada de insultos, hackeos ni floods, online ni AFK.",
                "Nadie tiene la obligación de dar soporte. Y no a las 3 AM.",
                "No preguntes si podés colaborar, preguntá cómo.",
                "¿Viste algo que no respeta esto? root@sysarmy.com",
            ],
            cocFull: 'versión completa',
            cocPage: '/coc/',
            petopsLine: 'PetOps: un tamagotchi, pero es un server. Mantenelo vivo.',
            bofhleLine: 'BOFHle: el wordle de los sysadmins. Adiviná el comando de linux.',
            timelinePage: '/timeline/',
            gitMore: (n) => `… ${n} más`,
            gitFail: 'fatal: no se pudo leer el log',
            aptMerch: [
                'Leyendo lista de paquetes… Hecho',
                'El paquete merch no está en los repos. Está en otro lado:'
            ],
            aptErr1: 'E: No se pudo abrir el archivo de bloqueo /var/lib/dpkg/lock-frontend - open (13: Permiso denegado)',
            aptErr2: 'E: No se pudo adquirir el bloqueo de dpkg (/var/lib/dpkg/lock-frontend). ¿Sos root?',
            curlNoUrl: 'curl: falta una URL. Probá `curl --help`.',
            curlDns: 'curl: (6) Could not resolve host: internet (el DNS lo rompió otro, como siempre)',
            wgetNoUrl: 'wget: falta una URL.',
            wgetDns: 'wget: unable to resolve host address — es DNS. Siempre es DNS.',
            sshMsg: 'ya estás adentro. relajate.',
            binMsg: 'No lo cattees.'
        },
        en: {
            welcome: [
                'Welcome to sysarmy.',
                'Type `help` to see the commands. Esc to leave the terminal.'
            ],
            notFound: (cmd) => `bash: ${cmd}: command not found`,
            pipes: 'bash: this shell is cheap, no pipes or redirects.',
            exitMsg: "You can't leave, you're on call.",
            sudoMsg: 'visitante is not in the sudoers file. This incident will be reported.',
            verb: { rm: 'remove', touch: 'create', mkdir: 'create directory', mv: 'move', cp: 'copy' },
            rofs: (cmd, verb, arg) => `${cmd}: cannot ${verb} ${arg}: Read-only file system`,
            rmLines: [
                'rm: removed /etc',
                'rm: removed /var/log',
                'rm: removed /home',
                'rm: removed /backups',
                '…relax, just kidding. There is no backup anyway.'
            ],
            rmDanger1: `rm: it is dangerous to operate recursively on '/'`,
            rmDanger2: 'rm: use --no-preserve-root to override this protection',
            missingOperand: (cmd) => `${cmd}: missing operand`,
            errNoSuch: 'No such file or directory',
            errPerm: 'Permission denied',
            errNotDir: 'Not a directory',
            errIsDir: 'Is a directory',
            lsAccess: (a) => `ls: cannot access '${a}': `,
            lsOpenDir: (a) => `ls: cannot open directory '${a}': `,
            cdPrefix: 'bash: cd: ',
            histEmpty: 'bash: !!: event not found',
            fortune: [
                'The problem sits between the chair and the keyboard.',
                'It worked in staging.',
                'It is DNS. It is always DNS.',
                'The backup exists. The restore is another matter.',
                'The monitoring is down, not the service. Probably.',
                'Did you try rebooting? No, seriously, did you?',
                'Whoever touched that left in 2019. Nobody maintains it.',
                'The disk was at 99%. It is always the disk.',
                'The cert expired on a Friday. As expected.',
                'It is documented. In a closed ticket. From 4 years ago.',
                'It is not a bug, it is distributed workload.',
                'That meeting could have been a PagerDuty incident.'
            ],
            chips: ['help', 'ls -la', 'sysarmy birras', 'chapters', 'systemctl list-units', 'sueldos', 'vim ~/README.txt', 'sudo ls'],
            chaptersLoading: 'checking chapters.sysar.my…',
            chaptersError: 'the chapters API call failed. Try again.',
            chaptersEmpty: 'no chapters yet. The world is big.',
            chaptersNoMatch: (q) => `no chapter matches "${q}". Try \`chapters\` to see them all.`,
            chaptersHeader: 'REGISTERED CHAPTERS',
            noChapterCta: 'No chapter in your city? Start one: write to ',
            vimCtrlC: 'Type  :qa!  and press <Enter> to abandon all changes and exit Vim',
            socials: SOCIALS,
            readmeName: 'README.txt',
            storeReadmeName: 'README',
            leeme: [
                'README — fake sysarmy terminal',
                '',
                'This is a fake shell on top of the real page:',
                'looks like Linux, but everything is read-only.',
                'Play around, you cannot break anything (they tried).',
                '',
                'Commands to try:',
                '  sysarmy --help        the community CLI',
                '  ls ~/chapters         local nodes (live data)',
                '  ls /dev/discord       featured discord channels',
                '  systemctl list-units  community services',
                '  cat /etc/motd         message of the day',
                '  fortune               BOFH wisdom',
                '  vim ~/README.txt      this file (quit with :q)',
                '',
                'Links:',
                { link: ['  discord', 'https://sysar.my/discord'] },
                { link: ['  meetup', 'https://www.meetup.com/sysarmy'] },
                { link: ['  store', 'https://tienda.sysarmy.com/'] },
                { link: ['  web', 'https://sysarmy.com/en/'] }
            ],
            tiendaReadme: [
                'Official sysarmy and Nerdearla merch.',
                'T-shirts (adult and kids), stickers, caps, tools and swag.',
                "Your team's inside jokes, now in cotton.",
                '',
                { link: ['store', 'https://tienda.sysarmy.com/'] }
            ],
            passwd: [
                'root:x:0:0:the one who can do everything:/root:/bin/bash',
                'daemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin',
                'www-data:x:33:33:the one serving apache:/var/www:/usr/sbin/nologin',
                'sshd:x:74:74:privilege-separated ssh:/var/empty:/usr/sbin/nologin',
                'visitante:x:1000:1000:an on-call sysadmin:/home/visitante:/bin/bash',
                'birra:x:1001:1001:served the first thursday:/tmp:/bin/birra',
                'nerd:x:1002:1002:organizes nerdearla:/home/nerd:/bin/zsh',
                'nobody:x:65534:65534:nobody, the happiest of all:/nonexistent:/usr/sbin/nologin'
            ],
            motd: 'sysarmy: support for those who give support. Since 2012, no emotional downtime.',
            flag: "there is no flag. and you won't read it anyway.",
            backupFile: 'we told you. there is no backup.',
            osVersion: '2012 (birra)',
            syslog: [
                'Dec  6 03:12:01 sysarmy CRON[2041]: (root) CMD (/usr/local/bin/backup.sh # did not run, obviously)',
                'Dec  6 07:44:12 sysarmy kernel: [51234.01] Out of memory: Killed process 1337 (status-meeting)',
                'Dec  6 09:03:55 sysarmy sshd[982]: Accepted publickey for visitante from 10.0.12.1 port 51234 ssh2',
                'Dec  6 09:04:01 sysarmy sshd[982]: pam_unix(sshd:session): session opened for user visitante',
                'Dec  6 10:15:33 sysarmy systemd[1]: adminbirras.service: Consumed 1.5L of beer.',
                'Dec  6 11:20:07 sysarmy kernel: [61200.70] EXT4-fs (sda1): mounted filesystem with ordered data mode',
                'Dec  6 12:00:00 sysarmy CRON[3110]: (visitante) CMD (echo "it is friday, do not deploy")',
                'Dec  6 15:42:18 sysarmy systemd[1]: Starting Daily Birra Timer...',
                'Dec  6 18:59:59 sysarmy sshd[982]: pam_unix(sshd:session): session closed for user visitante',
                'Dec  6 19:00:00 sysarmy systemd-logind[401]: New session 42 of user visitante.'
            ],
            about: [
                'sysarmy is people who work in tech (or close to it), with similar interests.',
                'We get together to share: online on Discord, Slack and IRC, and in person at AdminBirras and Nerdearla.',
                'The community is made by those who take part. Joining is as easy as dropping in and saying hi.'
            ],
            aboutMore: 'More: `man sysarmy`, `sysarmy social`, `sysarmy birras`.',
            nerdLines: [
                'Nerdearla: the biggest free tech event in the Spanish-speaking world.',
                'It is run by this very community. sysarmy is the community, Nerdearla is the event.'
            ],
            nerdSectionLink: 'see the section on this page',
            nerdUrl: 'https://nerdearla.com/en/?utm_source=sysarmy',
            birrasLines: [
                'AdminBirras: first Thursday of every month, from 19:00 until they kick us out.',
                'No talks, no slides, no agenda: beers and people from the field.',
                'Date and venue are confirmed on Meetup.'
            ],
            sueldosLine: 'The biggest IT salary survey in Argentina.',
            podcastLine: 'No hay backup: the monthly podcast.',
            tiendaLine: 'T-shirts, stickers, caps, tools and swag from sysarmy and Nerdearla.',
            discordLine: 'The community server: tech questions, work, off-topic and whatever comes up.',
            ircLine: '#sysarmy on Libera.Chat (irc.libera.chat:6697, TLS). Yes, we still use IRC.',
            discordMore: 'more: cat /dev/discord/<channel>',
            joinLabel: 'join',
            contactLabel: 'Write to us: ',
            groups: { core: 'coreutils', sys: 'system', otros: 'other' },
            helpTip: '`sysarmy <sub>` or the sub alone (e.g. birras). `man <cmd>` for more.',
            descs: {
                help: 'this help', ls: 'list directory contents', cd: 'change directory',
                pwd: 'print working directory', cat: 'print files', less: 'pager (it is cat, do not lie to yourself)',
                more: 'pager (it is cat)', head: 'first lines of a file', tail: 'last lines of a file',
                echo: 'print its arguments', clear: 'clear the screen', history: 'command history',
                alias: 'list aliases', env: 'environment variables', whatis: 'one-line description of a command',
                man: 'manual pages', sysarmy: 'the community CLI',
                systemctl: 'control community services', sudo: 'run commands as root (good luck)',
                su: 'switch user', rm: 'remove files (not really)', touch: 'create files',
                mkdir: 'create directories', mv: 'move files', cp: 'copy files', ping: 'measure latency',
                top: 'processes', htop: 'processes', uname: 'kernel info', whoami: 'who you are',
                id: 'uid/gid', hostname: 'host name', date: 'date and time', uptime: 'uptime',
                fortune: 'BOFH wisdom', exit: 'quit (no)', logout: 'quit (no)',
                vim: 'text editor (good luck)', vi: 'text editor', irssi: 'IRC client',
                weechat: 'IRC client', crontab: 'schedule community tasks', nano: 'editor',
                emacs: 'editor', git: 'version control', apt: 'package manager',
                curl: 'transfer data', wget: 'download files', ssh: 'remote connection'
            },
            whatisNoArg: 'whatis: what do you want me to look up?',
            whatisSysarmy: 'sysarmy (7)          - community of people in systems, IT and related fields',
            whatisNothing: 'nothing appropriate.',
            aliasWord: 'alias for',
            manNoArg: 'What manual page do you want?',
            manHeader: 'sysarmy manual',
            manName: 'NAME',
            manNoEntry: (q) => `No manual entry for ${q}`,
            manSysarmy: [
                'SYSARMY(1)                    Community manual                    SYSARMY(1)',
                '',
                'NAME',
                '       sysarmy - support for those who give support',
                '',
                'SYNOPSIS',
                '       sysarmy <subcommand> [args]',
                '',
                'DESCRIPTION',
                '       Community of people who work in systems, IT and related fields.',
                '       Born in 2012 so nobody has to explain alone why prod went down.',
                '       Meetups, surveys, a podcast, and Nerdearla.',
                '',
                '       People with similar interests who get together to share,',
                '       online (Discord, Slack, IRC) and in person (AdminBirras).',
                '       The community is made by those who take part.',
                '',
                'SUBCOMMANDS',
                '       ' + 'SUBS_PLACEHOLDER',
                '',
                'SYSARMY(1)                    Community manual                    SYSARMY(1)'
            ],
            sysUsage: 'usage: sysarmy <subcommand> [args]',
            sysSubsLabel: 'subcommands: ',
            sysNoSub: (s) => `sysarmy: '${s}' is not a subcommand. Try \`sysarmy --help\`.`,
            units: {
                'adminfest.service': { desc: 'the sysadmin day party', sub: 'partying' },
                'timeline.service': { desc: 'ten years of community history', sub: 'remembering' },
                'no-hay-backup.service': { desc: 'monthly podcast', sub: 'recording' },
                'blog.service': { desc: 'news and articles', sub: 'running' },
                'encuesta-sueldos.service': { desc: 'the biggest IT salary survey in Argentina', sub: 'running' },
                'rotito.service': { desc: 'is it broken or is it me?', sub: 'monitoring' },
                'jobs.service': { desc: 'job offers', sub: 'hiring' },
                'petops.service': { desc: 'the game of keeping a server alive', sub: 'surviving' },
                'bofhle.service': { desc: 'like wordle, but with linux commands', sub: 'guessing' },
                'adminbirras.service': { desc: 'meetup the first thursday of every month', sub: 'drinking' },
                'tienda.service': { desc: 'official merch', sub: 'selling' },
                'chapters.service': { desc: 'local nodes in several countries', sub: 'expanding' }
            },
            target: 'community',
            restartSec: 'one beer',
            statusNoUnit: 'systemctl status: missing unit name',
            yearsWord: 'years',
            statusJoke: 'everything under control. more or less.',
            sysUnsupported: (s) => `systemctl: '${s}' is not supported in this shell. Try list-units or status.`,
            sudoPrompt: (u) => `[sudo] password for ${u}: `,
            suPrompt: 'Password: ',
            suFail: 'su: Authentication failure',
            daysWord: 'days',
            envLang: 'en_US.UTF-8',
            groupsWord: 'groups',
            vim: {
                ro: '[readonly]', lines: 'lines', bytes: 'bytes',
                isDir: 'is a directory', newFile: '[New]', noName: '[No Name]',
                e45: "E45: 'readonly' option is set (add ! to override)",
                e45b: "E45: 'readonly' option is set",
                e492: (c) => `E492: Not an editor command: ${c}`,
                insert: '-- INSERT --'
            },
            irssi: [
                'Connecting to irc.libera.chat:6697 (TLS)…',
                '-!- Welcome to the Libera.Chat network, visitante',
                '-!- visitante [~visitante@sysarmy] joined #sysarmy',
                '<root> another one joining to ask why DNS is down',
                'This is not real irssi. The channel is:'
            ],
            crontabPerm: 'crontab: you do not have permission to edit the community crontab.',
            crontabBadOpt: (o) => `crontab: invalid option -- '${o}'`,
            crontabUsage: 'usage: crontab -l | crontab -e',
            crontabComment: '# yes, we know cron ORs dom and dow. do not write to us.',
            topMsg: 'top: not enough memory to even run top. Go to htop.',
            htopMsg: 'htop: not installed. The community runs on pedals and vim.',
            nanoMsg: 'nano: not installed. Use vim, like people.',
            emacsMsg: 'we use vim here. You must be lost.',
            gitMsg: 'On branch main. Nothing to commit: the community maintains itself.',
            timelineLine: 'more than ten years of community, commit by commit.',
            rotitoLine: 'Todorotómetro: status of the clouds, ISPs and services we use every day. Is it broken or is it me?',
            adminfestLine: 'AdminFest: the party we throw every year for SysAdmin Day, the last Friday of July.',
            cocTitle: 'CODE OF CONDUCT (summary)',
            cocLines: [
                "Friendly, respectful dialogue, always.",
                "We respect diversity in all its forms.",
                "No discrimination, exclusion or harassment.",
                "Whoever gets angry loses: count to 1024.",
                "We're professionals: no insults, hacks or floods, online or AFK.",
                "Nobody is obliged to give support. And not at 3 AM.",
                "Don't ask whether you can help, ask how.",
                "Saw something that breaks this? root@sysarmy.com",
            ],
            cocFull: 'full version',
            cocPage: '/en/coc/',
            petopsLine: 'PetOps: a tamagotchi, but it is a server. Keep it alive.',
            bofhleLine: 'BOFHle: wordle for sysadmins. Guess the linux command.',
            timelinePage: '/en/timeline/',
            gitMore: (n) => `… ${n} more`,
            gitFail: 'fatal: could not read the log',
            aptMerch: [
                'Reading package lists… Done',
                'Package merch is not in the repos. It is somewhere else:'
            ],
            aptErr1: 'E: Could not open lock file /var/lib/dpkg/lock-frontend - open (13: Permission denied)',
            aptErr2: 'E: Unable to acquire the dpkg frontend lock (/var/lib/dpkg/lock-frontend). Are you root?',
            curlNoUrl: 'curl: missing URL. Try `curl --help`.',
            curlDns: 'curl: (6) Could not resolve host: internet (someone else broke DNS, as usual)',
            wgetNoUrl: 'wget: missing URL.',
            wgetDns: 'wget: unable to resolve host address — it is DNS. It is always DNS.',
            sshMsg: 'you are already inside. relax.',
            binMsg: 'Do not cat it.'
        }
    };

    const S = STRINGS[LANG] || STRINGS.es;

    const term = document.getElementById('term');
    const screen = document.getElementById('term-screen');
    const output = document.getElementById('term-output');
    const termLine = document.getElementById('term-line');
    const input = document.getElementById('term-input');
    const promptEl = document.getElementById('term-prompt');
    const titleEl = document.getElementById('term-title');
    const chipsEl = document.getElementById('term-chips');
    if (!term || !screen || !output || !input || !promptEl) return;

    const USER = 'visitante';
    const HOST = 'sysarmy';
    const HOME = '/home/visitante';
    const BOOT_DATE = window.SYSARMY_BIRTH || new Date(2012, 6, 17);
    const yearsUp = () => {
        const now = new Date();
        const before = now.getMonth() < BOOT_DATE.getMonth() || (now.getMonth() === BOOT_DATE.getMonth() && now.getDate() < BOOT_DATE.getDate());
        return now.getFullYear() - BOOT_DATE.getFullYear() - (before ? 1 : 0);
    };

    // ---------- output helpers ----------

    function scrollDown() { screen.scrollTop = screen.scrollHeight; }

    function line(text, cls) {
        const div = document.createElement('div');
        if (cls) div.className = cls;
        div.textContent = text === undefined ? '' : text;
        output.append(div);
        scrollDown();
        return div;
    }

    function linkOut(label, url, display) {
        const div = document.createElement('div');
        div.append(document.createTextNode(label + ': '));
        const a = document.createElement('a');
        a.href = url;
        a.textContent = display || url;
        if (/^https?:/i.test(url)) {
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
        }
        div.append(a);
        output.append(div);
        scrollDown();
    }

    function blank() { line(''); }

    // ---------- prompt ----------

    let cwd = HOME;
    let prevCwd = HOME;
    let mode = 'normal'; // normal | sudo | su | ping | vim

    function displayCwd() {
        if (cwd === HOME) return '~';
        if (cwd.startsWith(HOME + '/')) return '~' + cwd.slice(HOME.length);
        return cwd;
    }

    function setPrompt() {
        promptEl.replaceChildren();
        const uh = document.createElement('span');
        uh.className = 't-uh';
        uh.textContent = `${USER}@${HOST}`;
        promptEl.append(uh, document.createTextNode(`:${displayCwd()}$ `));
        if (titleEl) titleEl.textContent = `┤ ${USER}@${HOST}: ${displayCwd()} ├`;
    }

    function setRawPrompt(text) {
        promptEl.textContent = text;
    }

    // print the current prompt + typed text into the scrollback
    function echoLine(text, rawPrompt) {
        const div = document.createElement('div');
        if (rawPrompt !== undefined) {
            div.append(document.createTextNode(rawPrompt + text));
        } else {
            const uh = document.createElement('span');
            uh.className = 't-uh';
            uh.textContent = `${USER}@${HOST}`;
            div.append(uh, document.createTextNode(`:${displayCwd()}$ `));
            div.append(document.createTextNode(text));
        }
        output.append(div);
        scrollDown();
    }

    // ---------- chapters API (shared with site.js) ----------

    let chaptersCache = null;
    let chaptersFetch = null;

    function fetchChapters() {
        if (chaptersCache) return Promise.resolve(chaptersCache);
        if (window.sysarmyChapters) {
            return window.sysarmyChapters().then((data) => {
                chaptersCache = data;
                return data;
            });
        }
        if (!chaptersFetch) {
            chaptersFetch = fetch('https://chapters.sysar.my/api/chapters/', { credentials: 'omit' })
                .then((res) => {
                    if (!res.ok) throw new Error(res.status);
                    return res.json();
                })
                .then((data) => {
                    chaptersCache = Array.isArray(data) ? data : [];
                    return chaptersCache;
                })
                .catch((err) => {
                    chaptersFetch = null;
                    throw err;
                });
        }
        return chaptersFetch;
    }

    const CHAPTER_LINK_FIELDS = [
        ['website', 'web'],
        ['community_url', LANG === 'en' ? 'community' : 'comunidad'],
        ['discord_url', 'discord'],
        ['telegram_url', 'telegram'],
        ['whatsapp_url', 'whatsapp'],
        ['meetup_url', 'meetup'],
        ['meetup_shortlink', LANG === 'en' ? 'next meetup' : 'evento'],
        ['twitter_url', LANG === 'en' ? 'x' : 'twitter'],
        ['github_url', 'github'],
        ['instagram_url', 'instagram']
    ];

    function chapterLines(c) {
        const items = [];
        items.push((c.emoji ? c.emoji + ' ' : '') + (c.name || c.slug || ''));
        const loc = [c.city, c.country].filter(Boolean).join(', ');
        if (loc) items.push(loc);
        if (c.description) items.push('', { wrap: c.description });
        items.push('');
        for (const [field, label] of CHAPTER_LINK_FIELDS) {
            if (!c[field]) continue;
            let url;
            try { url = new URL(c[field]); } catch { continue; }
            if (url.protocol !== 'https:' && url.protocol !== 'http:') continue;
            items.push({ link: ['  ' + label, url.href] });
        }
        items.push('', S.noChapterCta + 'root@sysarmy.com');
        return items;
    }

    const DISCORD_INVITE = 'https://sysar.my/discord';

    function discordChannels() {
        const out = [];
        for (const el of document.querySelectorAll('#dc-list .dc-ch')) {
            out.push({
                slug: el.dataset.slug || '',
                name: el.dataset.name || el.dataset.slug || '',
                topic: el.dataset.topic || '',
                note: el.dataset.note || ''
            });
        }
        return out.filter((c) => c.slug);
    }

    function discordChannelLines(c) {
        const items = ['#' + c.name];
        if (c.topic) items.push('', { wrap: c.topic });
        if (c.note) items.push('', { dim: '⚠ ' + c.note });
        items.push('', { link: [S.joinLabel, DISCORD_INVITE] });
        return items;
    }

    // ---------- virtual filesystem ----------

    const MT_OLD = new Date(2019, 5, 1);
    const MT_NOW = new Date();
    const MT_AGO = (days) => new Date(Date.now() - days * 86400000);

    function D(children, opts = {}) {
        return Object.assign({
            t: 'd', mode: 'drwxr-xr-x', owner: 'root', group: 'root',
            size: 4096, mtime: MT_OLD, children: children || {}
        }, opts);
    }
    function F(content, opts = {}) {
        return Object.assign({
            t: 'f', mode: '-rw-r--r--', owner: 'root', group: 'root',
            size: 0, mtime: MT_OLD, content: content || []
        }, opts);
    }

    const UNITS = {};
    {
        const meta = {
            'adminfest.service': { doc: 'https://adminfest.com/', exec: '/usr/bin/adminfest --ultimo-viernes-de-julio' },
            'timeline.service': { doc: 'https://sysarmy.com/timeline/', exec: '/usr/bin/git log --reverse' },
            'no-hay-backup.service': { doc: 'https://youtube.com/sysarmyar', exec: '/usr/bin/podcast --grabando' },
            'blog.service': { doc: 'https://sysarmy.com/blog/', exec: '/usr/bin/blog --posts' },
            'encuesta-sueldos.service': { doc: 'https://openqube.io/sueldos', exec: '/usr/bin/encuesta --respuestas=6k+' },
            'rotito.service': { doc: 'https://rotito.sysarmy.com/', exec: '/usr/bin/rotito --todorotometro' },
            'jobs.service': { doc: 'https://www.linkedin.com/groups/4736196', exec: '/usr/bin/jobs --ofertas' },
            'petops.service': { doc: 'https://sysarmy.com/petops/', exec: '/usr/bin/petops --no-dejes-que-se-muera' },
            'bofhle.service': { doc: 'https://sysarmy.com/bofhle/', exec: '/usr/bin/bofhle --seis-intentos' },
            'adminbirras.service': { doc: 'https://sysar.my/birras', exec: '/usr/bin/birras --primer-jueves' },
            'tienda.service': { doc: 'https://tienda.sysarmy.com/', exec: '/usr/bin/tienda --swag' },
            'chapters.service': { doc: 'https://sysarmy.com/chapters', exec: '/usr/bin/chapters --nodos' }
        };
        for (const [name, m] of Object.entries(meta)) {
            UNITS[name] = Object.assign({}, S.units[name], m);
        }
    }

    function unitFileContent(name, u) {
        return [
            '[Unit]',
            `Description=${u.desc}`,
            { link: ['Documentation', u.doc] },
            `After=${S.target}.target`,
            '',
            '[Service]',
            'Type=simple',
            `ExecStart=${u.exec}`,
            'Restart=always',
            `RestartSec=${S.restartSec}`,
            '',
            '[Install]',
            `WantedBy=${S.target}.target`
        ];
    }

    const leemeTxt = S.leeme;

    const passwdTxt = S.passwd;

    const osRelease = [
        'PRETTY_NAME="sysarmy GNU/Linux 2012 (birra)"',
        'NAME="sysarmy GNU/Linux"',
        'VERSION_ID="2012"',
        `VERSION="${S.osVersion}"`,
        'ID=sysarmy',
        { link: ['HOME_URL', 'https://sysarmy.com/'] },
        { link: ['SUPPORT_URL', 'https://sysar.my/discord'] },
        { link: ['BUG_REPORT_URL', 'mailto:root@sysarmy.com', 'root@sysarmy.com'] }
    ];

    const syslog = S.syslog;

    const motdTxt = [S.motd];
    const cocTxt = [S.cocTitle, '', ...S.cocLines.map((l, i) => ({ wrap: `${i + 1}. ${l}` })), '', { link: [S.cocFull, S.cocPage] }];

    const tiendaReadme = S.tiendaReadme;

    const systemdDir = {};
    {
        let i = 0;
        for (const [name, u] of Object.entries(UNITS)) {
            systemdDir[name] = F(() => unitFileContent(name, u), {
                mtime: new Date(2014 + i, (i * 3) % 12, 5 + i, 11 + i, 42)
            });
            i++;
        }
    }

    const tiendaDir = {
        [S.storeReadmeName]: F(tiendaReadme, { owner: 'visitante' })
    };

    const history = [];

    const fs = D({
        'home': D({
            'visitante': D({
                [S.readmeName]: F(leemeTxt, { mtime: MT_AGO(12) }),
                'chapters': D({}, { mtime: MT_AGO(30) }),
                'tienda': D(tiendaDir, { mtime: new Date(2024, 7, 3) }),
                '.bash_history': F(() => history.slice(), { mtime: MT_NOW }),
                '.flag': F([S.flag], {
                    owner: 'root', mode: '-rw-------', noread: true, mtime: new Date(2016, 0, 1)
                })
            }, { mtime: MT_AGO(45) })
        }, { mtime: BOOT_DATE }),
        'etc': D({
            'motd': F(motdTxt, { mtime: new Date(2019, 2, 14) }),
            'coc': F(cocTxt, { mtime: new Date(2015, 0, 21) }),
            'hostname': F(['sysarmy'], { mtime: BOOT_DATE }),
            'passwd': F(passwdTxt, { mtime: new Date(2021, 5, 9) }),
            'sudoers': F(['root ALL=(ALL:ALL) ALL'], {
                mode: '-r--r-----', noread: true, mtime: new Date(2018, 1, 28)
            }),
            'os-release': F(osRelease, { mtime: new Date(2023, 4, 5) }),
            'systemd': D({
                'system': D(systemdDir, { mtime: new Date(2022, 0, 20) })
            }, { mtime: new Date(2022, 0, 20) })
        }, { mtime: new Date(2018, 0, 2) }),
        'var': D({
            'log': D({
                'syslog': F(syslog, { mtime: MT_NOW })
            }, { mtime: MT_NOW })
        }),
        'backups': D({
            '.no_hay_backup': F([S.backupFile], { mtime: new Date(2012, 6, 18) })
        }, { mtime: BOOT_DATE }),
        'root': D({}, { mode: 'drwx------', noread: true, mtime: BOOT_DATE }),
        'dev': D({
            'discord': D({}, { group: 'discord', mtime: MT_NOW })
        }, { mtime: BOOT_DATE }),
        'tmp': D({}, { mode: 'drwxrwxrwt', mtime: MT_AGO(2) }),
        'usr': D({
            'bin': D({}, { mtime: BOOT_DATE })
        }, { mtime: BOOT_DATE })
    });

    // ~ and everything in it belongs to visitante (except root-owned .flag)
    {
        const homeNode = nodeAt(HOME);
        homeNode.owner = homeNode.group = 'visitante';
        const flag = homeNode.children['.flag'];
        const own = (n) => {
            for (const c of Object.values(n.children || {})) {
                if (c !== flag) { c.owner = 'visitante'; c.group = 'visitante'; }
                if (c.t === 'd') own(c);
            }
        };
        own(homeNode);
    }

    function resolvePath(p, base) {
        if (!p) return base || cwd;
        if (p.startsWith('~')) p = HOME + p.slice(1);
        else if (!p.startsWith('/')) p = (base || cwd) + '/' + p;
        const parts = [];
        for (const seg of p.split('/')) {
            if (!seg || seg === '.') continue;
            if (seg === '..') parts.pop();
            else parts.push(seg);
        }
        return '/' + parts.join('/');
    }

    function nodeAt(abs) {
        if (abs === '/') return fs;
        let node = fs;
        for (const seg of abs.split('/')) {
            if (!seg) continue;
            if (!node.children || !node.children[seg]) return null;
            node = node.children[seg];
        }
        return node;
    }

    const CHAPTERS_DIR = '/home/visitante/chapters';
    let chaptersLoaded = false;
    let chaptersDirPromise = null;

    function loadChaptersDir() {
        if (chaptersLoaded) return Promise.resolve();
        if (!chaptersDirPromise) {
            chaptersDirPromise = fetchChapters().then((cs) => {
                const dir = nodeAt(CHAPTERS_DIR);
                if (dir && dir.children) {
                    for (const c of cs) {
                        dir.children[c.slug] = F(() => chapterLines(c), {
                            owner: 'visitante', group: 'visitante', mtime: MT_AGO(20)
                        });
                    }
                }
                chaptersLoaded = true;
            }).catch(() => { chaptersLoaded = true; });
        }
        return chaptersDirPromise;
    }

    function needsChapters(abs) {
        return abs === CHAPTERS_DIR || abs.startsWith(CHAPTERS_DIR + '/');
    }

    const DISCORD_DIR = '/dev/discord';
    let discordLoaded = false;

    function loadDiscordDir() {
        if (discordLoaded) return;
        discordLoaded = true;
        const dir = nodeAt(DISCORD_DIR);
        if (!dir || !dir.children) return;
        for (const c of discordChannels()) {
            dir.children[c.slug] = F(() => discordChannelLines(c), {
                owner: 'root', group: 'discord', mtime: MT_NOW
            });
        }
    }

    function needsDiscord(abs) {
        return abs === DISCORD_DIR || abs.startsWith(DISCORD_DIR + '/');
    }

    // file content -> array of strings / {link:[label,url,display?]}
    function fileItems(node) {
        const c = typeof node.content === 'function' ? node.content() : node.content;
        return Array.isArray(c) ? c : [String(c)];
    }

    // note: strings have String.prototype.link (deprecated) — must check Array.isArray
    function itemText(item) {
        if (item && Array.isArray(item.link)) return `${item.link[0]}: ${item.link[2] || item.link[1]}`;
        if (item && item.wrap) return item.wrap;
        if (item && item.dim) return item.dim;
        return String(item);
    }

    function emitItem(item) {
        if (item && Array.isArray(item.link)) linkOut(item.link[0], item.link[1], item.link[2]);
        else if (item && item.wrap !== undefined) line(item.wrap, 't-wrap');
        else if (item && item.dim !== undefined) line(item.dim, 't-dim');
        else line(item);
    }

    // ---------- vim ----------

    let vimUi = null;
    let vimState = 'normal'; // normal | insert | cmd
    let vimMsg = '';
    let vimFileName = null;
    let lastZ = 0;

    function vimRows() {
        const lh = parseFloat(getComputedStyle(output).lineHeight) || 20;
        return Math.max(8, Math.floor((screen.clientHeight - 2 * lh) / lh));
    }

    function enterVim(args) {
        vimFileName = args[0] || null;
        let lines = [];
        let status;
        if (vimFileName) {
            const abs = resolvePath(vimFileName, cwd);
            const node = nodeAt(abs);
            if (node && node.t === 'f' && !node.noread) {
                lines = fileItems(node).map(itemText);
                status = `"${vimFileName}" ${S.vim.ro} ${lines.length} ${S.vim.lines}, ${fileSize(node)} ${S.vim.bytes}`;
            } else if (node && node.t === 'd') {
                status = `"${vimFileName}" ${S.vim.isDir}`;
                lines = [];
            } else {
                status = `"${vimFileName}" ${S.vim.newFile}`;
                lines = [];
            }
        } else {
            status = S.vim.noName;
        }

        const rows = vimRows();
        const buf = document.createElement('pre');
        buf.className = 'vim-buf';
        const pad = Math.max(0, rows - lines.length);
        const body = lines.concat(Array(pad).fill('~'));
        // block cursor on line 1, col 0
        const cur = document.createElement('span');
        cur.className = 'vim-cur';
        const firstLine = body.length ? body[0] : '~';
        cur.textContent = firstLine[0] || ' ';
        buf.append(cur, document.createTextNode(firstLine.slice(1)));
        if (body.length > 1) buf.append(document.createTextNode('\n' + body.slice(1).join('\n')));

        const statusBar = document.createElement('div');
        statusBar.className = 'vim-status';
        const stLeft = document.createElement('span');
        stLeft.textContent = ' ' + status;
        const quit = document.createElement('button');
        quit.type = 'button';
        quit.className = 'vim-quit';
        quit.textContent = '[ :q ]';
        quit.addEventListener('click', () => exitVim());
        statusBar.append(stLeft, quit);

        vimUi = document.createElement('div');
        vimUi.className = 'vim-ui';
        vimUi.append(buf, statusBar);
        screen.insertBefore(vimUi, termLine);

        vimState = 'normal';
        vimMsg = '';
        mode = 'vim';
        term.classList.add('vim');
        output.setAttribute('aria-live', 'off');
        input.value = '';
        setRawPrompt('');
        scrollDown();
        input.focus({ preventScroll: true });
    }

    function vimSetMsg(msg) {
        vimMsg = msg;
        setRawPrompt(vimState === 'cmd' ? ':' : msg);
    }

    function exitVim() {
        if (vimUi) { vimUi.remove(); vimUi = null; }
        term.classList.remove('vim');
        output.setAttribute('aria-live', 'polite');
        mode = 'normal';
        vimState = 'normal';
        vimMsg = '';
        input.value = '';
        setPrompt();
        scrollDown();
        input.focus({ preventScroll: true });
    }

    function vimCmd(cmd) {
        const c = cmd.trim();
        if (/^(q|q!|wq|wq!|x|x!|qa|qa!|quit)$/.test(c)) { exitVim(); return; }
        if (c === 'w' || c === 'w!') {
            vimState = 'normal';
            vimSetMsg(c === 'w' ? S.vim.e45 : S.vim.e45b);
            return;
        }
        vimState = 'normal';
        vimSetMsg(S.vim.e492(c));
    }

    function vimKey(e) {
        if (vimState === 'cmd') {
            if (e.key === 'Enter') {
                e.preventDefault();
                const c = input.value;
                input.value = '';
                vimCmd(c);
            } else if (e.key === 'Escape') {
                e.preventDefault();
                vimState = 'normal';
                input.value = '';
                vimSetMsg('');
            }
            return; // printable keys type into the cmdline
        }
        if (vimState === 'insert') {
            e.preventDefault();
            if (e.key === 'Escape') {
                vimState = 'normal';
                vimSetMsg('');
            }
            return;
        }
        // normal mode: swallow everything, only vim keys act
        e.preventDefault();
        if (e.key === ':') {
            vimState = 'cmd';
            input.value = '';
            setRawPrompt(':');
        } else if (e.key === 'i' || e.key === 'a' || e.key === 'o') {
            vimState = 'insert';
            vimSetMsg(S.vim.insert);
        } else if (e.key === 'Z') {
            const now = performance.now();
            if (now - lastZ < 700) { exitVim(); return; }
            lastZ = now;
        } else if (e.key === 'Escape') {
            vimSetMsg('');
        }
        input.value = '';
    }

    // ---------- ping ----------

    let pingTimer = null;
    let pingSeq = 0;
    let pingHost = '';
    let pingCount = 0;
    let pingTimes = [];

    function stopPing(ctrlC) {
        if (pingTimer) clearInterval(pingTimer);
        pingTimer = null;
        if (ctrlC) line('^C');
        line(`--- ${pingHost} ping statistics ---`, 't-dim');
        line(`${pingSeq} packets transmitted, ${pingSeq} received, 0% packet loss, time ${pingSeq * 1000}ms`);
        if (pingTimes.length) {
            const min = Math.min(...pingTimes), max = Math.max(...pingTimes);
            const avg = pingTimes.reduce((a, b) => a + b, 0) / pingTimes.length;
            line(`rtt min/avg/max/mdev = ${min.toFixed(3)}/${avg.toFixed(3)}/${max.toFixed(3)}/0.042 ms`);
        }
        mode = 'normal';
        term.classList.remove('busy');
        input.focus({ preventScroll: true });
    }

    function startPing(args) {
        let count = 0;
        let host = 'sysarmy.com';
        for (let i = 0; i < args.length; i++) {
            if (args[i] === '-c') { count = parseInt(args[i + 1], 10) || 0; i++; }
            else if (!args[i].startsWith('-')) host = args[i];
        }
        pingHost = host;
        pingSeq = 0;
        pingCount = count;
        pingTimes = [];
        mode = 'ping';
        term.classList.add('busy');
        line(`PING ${host} (10.0.0.42) 56(84) bytes of data.`);
        pingTimer = setInterval(() => {
            pingSeq++;
            const t = Math.random() < 0.12 ? 400 + Math.random() * 800 : 8 + Math.random() * 25;
            pingTimes.push(t);
            line(`64 bytes from ${host} (10.0.0.42): icmp_seq=${pingSeq} ttl=64 time=${t.toFixed(1)} ms`);
            if (pingCount && pingSeq >= pingCount) stopPing(false);
        }, 1000);
    }

    // Ctrl+C / keys while the input line is hidden (ping)
    document.addEventListener('keydown', (e) => {
        if (mode !== 'ping') return;
        if (e.ctrlKey && !e.metaKey && (e.key === 'c' || e.key === 'C') && !window.getSelection().toString()) {
            e.preventDefault();
            stopPing(true);
        }
    });

    // ---------- sudo / su password flows ----------

    let pendingSudo = null;

    function startPasswordPrompt(promptText, onDone) {
        mode = 'password';
        pendingSudo = { promptText, onDone };
        setRawPrompt(promptText);
        input.type = 'password';
        input.value = '';
    }

    function endPasswordPrompt(ctrlC) {
        const p = pendingSudo;
        pendingSudo = null;
        input.type = 'text';
        input.value = '';
        mode = 'normal';
        setPrompt();
        echoLine(ctrlC ? '^C' : '', p.promptText);
        if (!ctrlC) {
            setTimeout(() => { p.onDone(); scrollDown(); }, 600);
        }
    }

    // ---------- command helpers ----------

    function printChapterCta() {
        const div = document.createElement('div');
        div.append(document.createTextNode(S.noChapterCta));
        const a = document.createElement('a');
        a.href = 'mailto:root@sysarmy.com';
        a.textContent = 'root@sysarmy.com';
        div.append(a);
        output.append(div);
        scrollDown();
    }

    function chaptersTable(chapters) {
        line(S.chaptersHeader, 't-dim');
        for (const c of chapters) {
            const flag = c.emoji ? c.emoji + ' ' : '   ';
            const loc = [c.city, c.country].filter(Boolean).join(', ');
            line(`${flag}${(c.name || c.slug || '').padEnd(28)} ${loc}`);
        }
        blank();
        printChapterCta();
    }

    function chapterDetail(c) {
        for (const item of chapterLines(c)) emitItem(item);
        blank();
    }

    function chaptersCommand(query) {
        line(S.chaptersLoading, 't-dim');
        return fetchChapters().then((chapters) => {
            const last = output.lastElementChild;
            if (last && last.textContent === S.chaptersLoading) last.remove();
            if (!chapters.length) { line(S.chaptersEmpty); return; }
            if (!query) { chaptersTable(chapters); return; }
            const q = query.toLowerCase();
            const match = chapters.find((c) =>
                (c.slug || '').toLowerCase() === q ||
                (c.name || '').toLowerCase().includes(q) ||
                (c.city || '').toLowerCase().includes(q) ||
                (c.slug || '').toLowerCase().includes(q)
            );
            if (!match) { line(S.chaptersNoMatch(query)); return; }
            chapterDetail(match);
        }).catch(() => {
            const last = output.lastElementChild;
            if (last && last.textContent === S.chaptersLoading) last.remove();
            line(S.chaptersError);
        });
    }

    function uptimeText() {
        const now = new Date();
        const days = Math.floor((now - BOOT_DATE) / 86400000);
        const hh = String(now.getHours()).padStart(2, '0');
        const mm = String(now.getMinutes()).padStart(2, '0');
        const ss = String(now.getSeconds()).padStart(2, '0');
        return ` ${hh}:${mm}:${ss} up ${days} ${S.daysWord}, ${now.getHours()}:${mm},  1 user,  load average: 0.42, 0.37, 0.31`;
    }

    function nerdearla() {
        line(S.nerdLines[0], 't-wrap');
        line(S.nerdLines[1], 't-wrap');
        linkOut('web', S.nerdUrl);
        const div = document.createElement('div');
        const a = document.createElement('a');
        a.href = '#nerdearla';
        a.textContent = S.nerdSectionLink;
        a.addEventListener('click', (e) => {
            e.preventDefault();
            document.getElementById('nerdearla')?.scrollIntoView({ behavior: 'smooth' });
        });
        div.append(a);
        output.append(div);
        scrollDown();
    }

    function rmrf(withSudo) {
        let i = 0;
        const step = () => {
            if (i < S.rmLines.length) {
                line(S.rmLines[i]);
                i++;
                setTimeout(step, 120);
            }
        };
        step();
    }

    // ---------- ls ----------

    const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    function fmtMtime(d) {
        const now = new Date();
        const sixMonths = 15552000000;
        if (now - d > sixMonths || d > now) {
            return `${MONTHS[d.getMonth()]} ${String(d.getDate()).padStart(2)}  ${d.getFullYear()}`;
        }
        return `${MONTHS[d.getMonth()]} ${String(d.getDate()).padStart(2)} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    }

    function fileSize(node) {
        if (node.t === 'd') return 4096;
        if (node.fixedSize !== undefined) return node.fixedSize;
        return new TextEncoder().encode(fileItems(node).map(itemText).join('\n')).length;
    }

    function linkCount(node) {
        if (node.t !== 'd') return 1;
        return 2 + Object.values(node.children || {}).filter((c) => c.t === 'd').length;
    }

    function longEntry(name, node) {
        const div = document.createElement('div');
        div.append(document.createTextNode(
            `${node.mode} ${String(linkCount(node)).padStart(2)} ${node.owner.padEnd(9)} ${node.group.padEnd(9)} ${String(fileSize(node)).padStart(7)} ${fmtMtime(node.mtime)} `
        ));
        const nm = document.createElement('span');
        nm.textContent = name;
        if (node.t === 'd') nm.className = 't-dir';
        div.append(nm);
        output.append(div);
        scrollDown();
    }

    function shortListing(entries) {
        // entries: [name, node]
        if (!entries.length) return;
        const maxLen = Math.max(...entries.map(([n]) => n.length)) + 2;
        const cols = Math.max(1, Math.floor(72 / maxLen));
        const rows = Math.ceil(entries.length / cols);
        for (let r = 0; r < rows; r++) {
            const div = document.createElement('div');
            for (let c = 0; c < cols; c++) {
                const e = entries[c * rows + r];
                if (!e) continue;
                const span = document.createElement('span');
                span.textContent = e[0].padEnd(c === cols - 1 ? 0 : maxLen);
                if (e[1].t === 'd') span.className = 't-dir';
                div.append(span);
            }
            output.append(div);
        }
        scrollDown();
    }

    function listDir(abs, node, long, all) {
        let names = Object.keys(node.children).sort();
        if (all) names = ['.', '..'].concat(names);
        else names = names.filter((n) => !n.startsWith('.'));
        if (!names.length) return;
        const entryFor = (n) => {
            if (n === '.') return node;
            if (n === '..') return nodeAt(resolvePath(abs + '/..')) || node;
            return node.children[n];
        };
        if (long) {
            const total = names.reduce((s, n) => s + fileSize(entryFor(n)), 0);
            line('total ' + Math.max(1, Math.ceil(total / 1024)));
            for (const n of names) longEntry(n, entryFor(n));
        } else {
            shortListing(names.map((n) => [n, entryFor(n)]));
        }
    }

    async function cmdLs(args) {
        let long = false, all = false;
        const paths = [];
        for (const a of args) {
            if (a.startsWith('-') && a.length > 1) {
                if (a.includes('l')) long = true;
                if (a.includes('a')) all = true;
            } else {
                paths.push(a);
            }
        }
        if (!paths.length) paths.push('.');
        const targets = paths.map((p) => ({ arg: p, abs: resolvePath(p, cwd) }));
        if (targets.some((t) => needsChapters(t.abs))) await loadChaptersDir();
        if (targets.some((t) => needsDiscord(t.abs))) loadDiscordDir();
        const multi = targets.length > 1;
        let firstBlock = true;
        for (const t of targets) {
            const node = nodeAt(t.abs);
            if (!node) {
                line(`${S.lsAccess(t.arg)}${S.errNoSuch}`);
                continue;
            }
            if (node.t === 'd') {
                if (node.noread) {
                    line(`${S.lsOpenDir(t.arg)}${S.errPerm}`);
                    continue;
                }
                if (multi) {
                    if (!firstBlock) blank();
                    line(`${t.arg}:`);
                }
                listDir(t.abs, node, long, all);
            } else {
                const name = t.arg.endsWith('/') ? t.arg.slice(0, -1).split('/').pop() : t.arg.split('/').pop();
                if (long) longEntry(name, node);
                else {
                    const div = document.createElement('div');
                    div.textContent = name;
                    output.append(div);
                    scrollDown();
                }
            }
            firstBlock = false;
        }
    }

    async function cmdCd(args) {
        const target = args[0];
        if (!target || target === '~') {
            prevCwd = cwd; cwd = HOME; setPrompt(); return;
        }
        if (target === '-') {
            const tmp = cwd;
            cwd = prevCwd; prevCwd = tmp;
            setPrompt();
            line(displayCwd());
            return;
        }
        const abs = resolvePath(target, cwd);
        if (needsChapters(abs)) await loadChaptersDir();
        if (needsDiscord(abs)) loadDiscordDir();
        const node = nodeAt(abs);
        if (!node) { line(`${S.cdPrefix}${target}: ${S.errNoSuch}`); return; }
        if (node.t !== 'd') { line(`${S.cdPrefix}${target}: ${S.errNotDir}`); return; }
        if (node.noread) { line(`${S.cdPrefix}${target}: ${S.errPerm}`); return; }
        prevCwd = cwd;
        cwd = abs;
        setPrompt();
    }

    async function cmdCat(args, cmdName) {
        if (!args.length) { line(S.missingOperand(cmdName)); return; }
        let files = args;
        let maxLines = null, fromEnd = false;
        if (cmdName === 'head' || cmdName === 'tail') {
            maxLines = 10;
            fromEnd = cmdName === 'tail';
            files = [];
            for (let i = 0; i < args.length; i++) {
                if (args[i] === '-n' && args[i + 1]) { maxLines = parseInt(args[i + 1], 10) || 10; i++; }
                else if (/^-n\d+$/.test(args[i])) maxLines = parseInt(args[i].slice(2), 10);
                else if (/^-\d+$/.test(args[i])) maxLines = parseInt(args[i].slice(1), 10);
                else files.push(args[i]);
            }
            if (!files.length) { line(S.missingOperand(cmdName)); return; }
        }
        const targets = files.map((p) => ({ arg: p, abs: resolvePath(p, cwd) }));
        if (targets.some((t) => needsChapters(t.abs))) await loadChaptersDir();
        if (targets.some((t) => needsDiscord(t.abs))) loadDiscordDir();
        for (const t of targets) {
            const node = nodeAt(t.abs);
            if (!node) { line(`${cmdName}: ${t.arg}: ${S.errNoSuch}`); continue; }
            if (node.t === 'd') { line(`${cmdName}: ${t.arg}: ${S.errIsDir}`); continue; }
            if (node.noread) { line(`${cmdName}: ${t.arg}: ${S.errPerm}`); continue; }
            let items = fileItems(node);
            if (maxLines !== null) {
                items = fromEnd ? items.slice(-maxLines) : items.slice(0, maxLines);
            }
            for (const item of items) emitItem(item);
        }
    }

    // ---------- sysarmy CLI ----------

    const ABOUT = S.about;

    const SYSARMY_SUBS = {
        birras(args) {
            for (const l of S.birrasLines) line(l, 't-wrap');
            linkOut('meetup', 'https://sysar.my/birras');
        },
        chapters(args) { return chaptersCommand(args.join(' ')); },
        sueldos() {
            line(S.sueldosLine);
            linkOut('encuesta', 'https://openqube.io/sueldos');
        },
        podcast() {
            line(S.podcastLine);
            linkOut('youtube', 'https://youtube.com/sysarmyar');
        },
        blog() { linkOut('blog', 'https://sysarmy.com/blog/'); },
        tienda() {
            line(S.tiendaLine, 't-wrap');
            linkOut('tienda', 'https://tienda.sysarmy.com/');
        },
        discord() {
            line(S.discordLine, 't-wrap');
            const cs = discordChannels();
            if (cs.length) {
                const names = cs.map((c) => '#' + c.name);
                const w = Math.max(...names.map((n) => n.length)) + 2;
                let row = '';
                for (const n of names) {
                    if ((row + n).length > 78) { line(row); row = ''; }
                    row += n.padEnd(w);
                }
                if (row) line(row);
                line(S.discordMore, 't-dim');
            }
            linkOut('discord', DISCORD_INVITE);
        },
        timeline() {
            line(S.timelineLine, 't-wrap');
            linkOut('timeline', S.timelinePage);
        },
        slack() { linkOut('slack', 'https://sysar.my/slack'); },
        irc() {
            line(S.ircLine, 't-wrap');
            linkOut('webchat', 'https://web.libera.chat/#sysarmy');
        },
        meetup() { linkOut('meetup', 'https://www.meetup.com/sysarmy'); },
        jobs() { linkOut('jobs', 'https://www.linkedin.com/groups/4736196'); },
        petops() {
            line(S.petopsLine, 't-wrap');
            linkOut('petops', '/petops/');
        },
        bofhle() {
            line(S.bofhleLine, 't-wrap');
            linkOut('bofhle', '/bofhle/');
        },
        adminfest() {
            line(S.adminfestLine, 't-wrap');
            linkOut('adminfest', 'https://adminfest.com/');
        },
        rotito() {
            line(S.rotitoLine, 't-wrap');
            linkOut('rotito', 'https://rotito.sysarmy.com/');
        },
        social() { for (const [l, u] of S.socials) linkOut(l, u); },
        nerdearla() { nerdearla(); },
        coc() { for (const it of cocTxt) emitItem(it); },
        about() {
            for (const l of ABOUT) line(l, 't-wrap');
            line(S.aboutMore, 't-dim t-wrap');
        },
        contacto() {
            const div = document.createElement('div');
            div.append(document.createTextNode(S.contactLabel));
            const a = document.createElement('a');
            a.href = 'mailto:root@sysarmy.com';
            a.textContent = 'root@sysarmy.com';
            div.append(a);
            output.append(div);
            scrollDown();
        }
    };

    const ALIASES = {
        'birras': 'sysarmy birras',
        'adminbirras': 'sysarmy birras',
        'chapters': 'sysarmy chapters',
        'sueldos': 'sysarmy sueldos',
        'encuesta': 'sysarmy sueldos',
        'podcast': 'sysarmy podcast',
        'no-hay-backup': 'sysarmy podcast',
        'blog': 'sysarmy blog',
        'tienda': 'sysarmy tienda',
        'discord': 'sysarmy discord',
        'timeline': 'sysarmy timeline',
        'slack': 'sysarmy slack',
        'irc': 'sysarmy irc',
        'meetup': 'sysarmy meetup',
        'jobs': 'sysarmy jobs',
        'rotito': 'sysarmy rotito',
        'adminfest': 'sysarmy adminfest',
        'petops': 'sysarmy petops',
        'bofhle': 'sysarmy bofhle',
        'social': 'sysarmy social',
        'nerdearla': 'sysarmy nerdearla',
        'contacto': 'sysarmy contacto',
        'about': 'sysarmy about',
        'coc': 'sysarmy coc',
        'contact': 'sysarmy contacto',
        'dir': 'ls',
        'll': 'ls -l'
    };

    // ---------- command registry ----------

    const CMDS = {
        help: { desc: S.descs.help, group: 'otros',
            run() {
                const groups = [
                    [S.groups.core, Object.keys(CMDS).filter((k) => CMDS[k].group === 'core').sort()],
                    ['sysarmy', Object.keys(SYSARMY_SUBS)],
                    [S.groups.sys, Object.keys(CMDS).filter((k) => CMDS[k].group === 'sys').sort()],
                    [S.groups.otros, Object.keys(CMDS).filter((k) => CMDS[k].group === 'otros').sort()]
                ];
                for (const [g, cmds] of groups) {
                    const div = line('', 't-wrap t-hang');
                    const label = document.createElement('span');
                    label.className = 't-dim';
                    label.textContent = (g + ':').padEnd(11);
                    div.append(label, document.createTextNode(cmds.join('  ')));
                }
                line(S.helpTip, 't-dim t-wrap');
            }
        },
        ls: { desc: S.descs.ls, group: 'core', run: (a) => cmdLs(a) },
        cd: { desc: S.descs.cd, group: 'core', run: (a) => cmdCd(a) },
        pwd: { desc: S.descs.pwd, group: 'core', run: () => line(cwd) },
        cat: { desc: S.descs.cat, group: 'core', run: (a) => cmdCat(a, 'cat') },
        less: { desc: S.descs.less, group: 'core', run: (a) => cmdCat(a, 'less') },
        more: { desc: S.descs.more, group: 'core', run: (a) => cmdCat(a, 'more') },
        head: { desc: S.descs.head, group: 'core', run: (a) => cmdCat(a, 'head') },
        tail: { desc: S.descs.tail, group: 'core', run: (a) => cmdCat(a, 'tail') },
        echo: { desc: S.descs.echo, group: 'core',
            run(args) {
                const envs = { '$USER': USER, '$HOME': HOME, '$SHELL': '/bin/bash', '$PWD': cwd, '$HOSTNAME': HOST, '$0': 'bash', '$?': '0' };
                line(args.join(' ').replace(/\$\w+|\$\?/g, (v) => envs[v] !== undefined ? envs[v] : ''));
            }
        },
        clear: { desc: S.descs.clear, group: 'core', run: () => output.replaceChildren() },
        history: { desc: S.descs.history, group: 'core',
            run: () => history.forEach((h, i) => line(`  ${i + 1}  ${h}`))
        },
        alias: { desc: S.descs.alias, group: 'core',
            run() {
                for (const [a, v] of Object.entries(ALIASES)) line(`alias ${a}='${v}'`);
            }
        },
        env: { desc: S.descs.env, group: 'core',
            run() {
                for (const l of [
                    `USER=${USER}`, `HOME=${HOME}`, 'SHELL=/bin/bash', `PWD=${cwd}`,
                    `HOSTNAME=${HOST}`, `LANG=${S.envLang}`, 'TERM=xterm-256color',
                    'EDITOR=vim', 'PATH=/usr/local/bin:/usr/bin:/bin:/usr/games', 'SHLVL=1'
                ]) line(l);
            }
        },
        whatis: { desc: S.descs.whatis, group: 'core',
            run(args) {
                if (!args.length) { line(S.whatisNoArg); return; }
                for (const q of args) {
                    if (q === 'sysarmy') { line(S.whatisSysarmy, 't-wrap'); continue; }
                    if (CMDS[q]) line(`${(q + ' (1)').padEnd(20)} - ${CMDS[q].desc}`);
                    else if (ALIASES[q]) line(`${(q + ' (1)').padEnd(20)} - ${S.aliasWord} '${ALIASES[q]}'`);
                    else line(`${q}: ${S.whatisNothing}`);
                }
            }
        },
        man: { desc: S.descs.man, group: 'core',
            run(args) {
                const q = args[0];
                if (!q) { line(S.manNoArg); return; }
                if (q === 'sysarmy') {
                    for (const l of S.manSysarmy) {
                        line(l === '       SUBS_PLACEHOLDER' ? '       ' + Object.keys(SYSARMY_SUBS).join(', ') : l);
                    }
                    return;
                }
                const key = ALIASES[q] ? ALIASES[q].split(' ')[0] : q;
                const cmd = CMDS[q] || CMDS[key];
                if (cmd) {
                    const name = q.toUpperCase();
                    for (const l of [
                        `${name}(1)                     ${S.manHeader.padEnd(30)}${name}(1)`,
                        '',
                        S.manName,
                        `       ${q} - ${cmd.desc}`,
                        ''
                    ]) line(l);
                } else {
                    line(S.manNoEntry(q));
                }
            }
        },
        sysarmy: { desc: S.descs.sysarmy, group: 'sysarmy',
            run(args) {
                const sub = args[0];
                if (!sub || sub === '--help' || sub === '-h') {
                    line(S.sysUsage);
                    line('');
                    line(S.sysSubsLabel + Object.keys(SYSARMY_SUBS).join('  '));
                    return;
                }
                const fn = SYSARMY_SUBS[sub];
                if (!fn) { line(S.sysNoSub(sub)); return; }
                return fn(args.slice(1));
            },
            complete(argIdx, token) {
                if (argIdx === 0) return Object.keys(SYSARMY_SUBS).filter((s) => s.startsWith(token));
                return null;
            }
        },
        systemctl: { desc: S.descs.systemctl, group: 'sys',
            run(args) {
                const sub = args[0];
                if (sub === 'list-units' || !sub) {
                    const entries = Object.entries(UNITS);
                    const nameW = Math.max(4, ...entries.map(([n]) => n.length)) + 2;
                    const subW = Math.max(3, ...entries.map(([, u]) => u.sub.length)) + 2;
                    line(`${'UNIT'.padEnd(nameW)}LOAD   ${'ACTIVE'.padEnd(7)}${'SUB'.padEnd(subW)}DESCRIPTION`, 't-dim');
                    for (const [name, u] of entries) {
                        line(`${name.padEnd(nameW)}loaded ${'active'.padEnd(7)}${u.sub.padEnd(subW)}${u.desc}`);
                    }
                    blank();
                    line(`${Object.keys(UNITS).length} loaded units listed.`, 't-dim');
                    return;
                }
                if (sub === 'status') {
                    let unit = args[1];
                    if (!unit) { line(S.statusNoUnit); return; }
                    if (!unit.endsWith('.service')) unit += '.service';
                    const u = UNITS[unit];
                    if (!u) { line(`Unit ${unit} could not be found.`); return; }
                    const div = document.createElement('div');
                    div.textContent = `● ${unit} - ${u.desc}`;
                    output.append(div);
                    line(`   Loaded: loaded (/etc/systemd/system/${unit}; enabled; preset: enabled)`);
                    line(`   Active: active (running) since Tue 2012-07-17 00:00:01 UTC; ${yearsUp()} ${S.yearsWord} ago`);
                    const doc = document.createElement('div');
                    doc.append(document.createTextNode('     Docs: '));
                    const a = document.createElement('a');
                    a.href = u.doc; a.textContent = u.doc; a.target = '_blank'; a.rel = 'noopener noreferrer';
                    doc.append(a);
                    output.append(doc);
                    line(' Main PID: 42 (birras)');
                    line('    Tasks: 3 (limit: 4096)');
                    line('   CGroup: /' + S.target + '.slice/' + unit);
                    blank();
                    line(`Dec  6 20:12:04 ${HOST} systemd[1]: Started ${u.desc}.`);
                    line(`Dec  6 20:12:05 ${HOST} ${unit.split('.')[0]}[42]: ${S.statusJoke}`);
                    return;
                }
                line(S.sysUnsupported(sub));
            }
        },
        sudo: { desc: S.descs.sudo, group: 'sys',
            run(args) {
                startPasswordPrompt(S.sudoPrompt(USER), () => {
                    line(S.sudoMsg, 't-wrap');
                });
            }
        },
        su: { desc: S.descs.su, group: 'sys',
            run() {
                startPasswordPrompt(S.suPrompt, () => {
                    line(S.suFail, 't-wrap');
                });
            }
        },
        rm: { desc: S.descs.rm, group: 'core',
            run(args) {
                const targets = args.filter((a) => !a.startsWith('-'));
                const flags = args.filter((a) => a.startsWith('-')).join('');
                if (targets.includes('/') || targets.includes('/*')) {
                    if (flags.includes('-no-preserve-root') || args.includes('--no-preserve-root')) {
                        rmrf();
                        return;
                    }
                    line(S.rmDanger1);
                    line(S.rmDanger2);
                    return;
                }
                for (const t of targets) line(S.rofs('rm', S.verb.rm, `'${t}'`), 't-wrap');
                if (!targets.length) line(S.missingOperand('rm'));
            }
        },
        touch: { desc: S.descs.touch, group: 'core', run: (a) => line(S.rofs('touch', S.verb.touch, `'${a[0] || '?'}'`), 't-wrap') },
        mkdir: { desc: S.descs.mkdir, group: 'core', run: (a) => line(S.rofs('mkdir', S.verb.mkdir, `'${a[0] || '?'}'`), 't-wrap') },
        mv: { desc: S.descs.mv, group: 'core', run: (a) => line(S.rofs('mv', S.verb.mv, `'${a[0] || '?'}'`), 't-wrap') },
        cp: { desc: S.descs.cp, group: 'core', run: (a) => line(S.rofs('cp', S.verb.cp, `'${a[0] || '?'}'`), 't-wrap') },
        ping: { desc: S.descs.ping, group: 'otros', run: (a) => startPing(a) },
        top: { desc: S.descs.top, group: 'sys', run: () => line(S.topMsg, 't-wrap') },
        htop: { desc: S.descs.htop, group: 'sys', run: () => line(S.htopMsg, 't-wrap') },
        uname: { desc: S.descs.uname, group: 'sys',
            run(args) {
                if (args.includes('-a') || args.includes('--all')) {
                    line('Linux sysarmy 6.12.0-sysarmy #2012 SMP PREEMPT_DYNAMIC Tue Jul 17 00:00:00 UTC 2012 x86_64 GNU/Linux');
                } else {
                    line('Linux');
                }
            }
        },
        whoami: { desc: S.descs.whoami, group: 'sys', run: () => line(USER) },
        id: { desc: S.descs.id, group: 'sys',
            run: () => line(`uid=1000(${USER}) gid=1000(${USER}) ${S.groupsWord}=1000(${USER}),27(birras)`)
        },
        hostname: { desc: S.descs.hostname, group: 'sys', run: () => line(HOST) },
        date: { desc: S.descs.date, group: 'sys', run: () => line(new Date().toString()) },
        uptime: { desc: S.descs.uptime, group: 'sys', run: () => line(uptimeText()) },
        fortune: { desc: S.descs.fortune, group: 'otros', run: () => line(S.fortune[Math.floor(Math.random() * S.fortune.length)], 't-wrap') },
        exit: { desc: S.descs.exit, group: 'otros', run: () => { line('logout'); line(S.exitMsg, 't-wrap'); } },
        logout: { desc: S.descs.logout, group: 'otros', run: () => { line('logout'); line(S.exitMsg); } },
        vim: { desc: S.descs.vim, group: 'otros', run: (a) => enterVim(a) },
        vi: { desc: S.descs.vi, group: 'otros', run: (a) => enterVim(a) },
        irssi: { desc: S.descs.irssi, group: 'otros',
            run() {
                line(S.irssi[0], 't-dim');
                line(S.irssi[1], 't-dim');
                line(S.irssi[2], 't-dim');
                line(S.irssi[3], 't-wrap');
                line(S.irssi[4], 't-wrap');
                linkOut('#sysarmy', 'https://web.libera.chat/#sysarmy');
            }
        },
        weechat: { desc: S.descs.weechat, group: 'otros', run: () => CMDS.irssi.run() },
        crontab: { desc: S.descs.crontab, group: 'sys',
            run(args) {
                if (args[0] === '-e') {
                    line(S.crontabPerm, 't-wrap');
                    return;
                }
                if (args[0] && args[0] !== '-l') {
                    line(S.crontabBadOpt(args[0].replace(/^-/, '')));
                    line(S.crontabUsage);
                    return;
                }
                line('# m  h   dom  mon  dow  command');
                line('  0  19  1-7  *    4    /usr/local/bin/adminbirras --hasta-que-nos-echen');
                line(S.crontabComment, 't-dim');
            }
        },
        nano: { desc: S.descs.nano, group: 'otros', run: () => line(S.nanoMsg, 't-wrap') },
        emacs: { desc: S.descs.emacs, group: 'otros', run: () => line(S.emacsMsg, 't-wrap') },
        git: { desc: S.descs.git, group: 'otros',
            run(args) {
                if (args[0] !== 'log') { line(S.gitMsg, 't-wrap'); return; }
                const rev = args.includes('--reverse');
                return window.sysarmyTimeline().then(({ data, en }) => {
                    const list = rev ? data.items.slice(0, 10) : data.items.slice(-10).reverse();
                    for (const it of list) {
                        const ov = en[it.id] || {};
                        line(`${window.sysarmyHash(it.slug)} ${it.date} ${ov.title || it.title}`, 't-wrap');
                    }
                    linkOut(S.gitMore(data.items.length - 10) + ':', S.timelinePage, S.timelinePage);
                }).catch(() => line(S.gitFail, 't-wrap'));
            }
        },
        apt: { desc: S.descs.apt, group: 'sys',
            run(args) {
                if (args[0] === 'install' && args[1] === 'merch') {
                    for (const l of S.aptMerch) line(l);
                    linkOut('tienda', 'https://tienda.sysarmy.com/');
                    return;
                }
                line(S.aptErr1);
                line(S.aptErr2);
            }
        },
        curl: { desc: S.descs.curl, group: 'otros',
            run(args) {
                const url = args.find((a) => !a.startsWith('-'));
                if (!url) { line(S.curlNoUrl); return; }
                line(S.curlDns, 't-wrap');
            }
        },
        wget: { desc: S.descs.wget, group: 'otros',
            run(args) {
                const url = args.find((a) => !a.startsWith('-'));
                if (!url) { line(S.wgetNoUrl); return; }
                line(S.wgetDns, 't-wrap');
            }
        },
        ssh: { desc: S.descs.ssh, group: 'otros', run: () => line(S.sshMsg, 't-wrap') }
    };

    // /usr/bin entries from the registry (+ aliases)
    const usrBin = nodeAt('/usr/bin');
    for (const name of Object.keys(CMDS).concat(Object.keys(ALIASES))) {
        usrBin.children[name] = F([`${name}: ELF 64-bit LSB pie executable, x86-64. ${S.binMsg}`, ''], {
            mode: '-rwxr-xr-x', fixedSize: 42000 + (name.length * 977) % 60000
        });
    }

    // ---------- parsing ----------

    function tokenize(s) {
        const toks = [];
        let cur = '', q = null;
        for (const ch of s) {
            if (q) { if (ch === q) q = null; else cur += ch; continue; }
            if (ch === '"' || ch === "'") { q = ch; continue; }
            if (/\s/.test(ch)) { if (cur) { toks.push(cur); cur = ''; } continue; }
            cur += ch;
        }
        if (cur || q !== null) toks.push(cur);
        return toks;
    }

    function splitChain(s) {
        const segs = [];
        let cur = '', q = null;
        for (let i = 0; i < s.length; i++) {
            const ch = s[i];
            if (q) { cur += ch; if (ch === q) q = null; continue; }
            if (ch === '"' || ch === "'") { q = ch; cur += ch; continue; }
            if (ch === ';' || (ch === '&' && s[i + 1] === '&')) {
                if (cur.trim()) segs.push(cur.trim());
                cur = '';
                if (ch === '&') i++;
                continue;
            }
            cur += ch;
        }
        if (cur.trim()) segs.push(cur.trim());
        return segs;
    }

    function hasPipes(s) {
        let q = null;
        for (let i = 0; i < s.length; i++) {
            const ch = s[i];
            if (q) { if (ch === q) q = null; continue; }
            if (ch === '"' || ch === "'") { q = ch; continue; }
            if (ch === '|' || ch === '>' || ch === '<') return true;
        }
        return false;
    }

    async function runOne(seg) {
        const toks = tokenize(seg);
        if (!toks.length) return;
        let head = toks[0].toLowerCase();
        let args = toks.slice(1);

        if (ALIASES[head]) {
            const expanded = tokenize(ALIASES[head]);
            head = expanded[0];
            args = expanded.slice(1).concat(args);
        }

        const cmd = CMDS[head];
        if (!cmd) { line(S.notFound(toks[0]), 't-wrap'); return; }
        const r = cmd.run(args);
        if (r && r.then) await r;
    }

    async function run(raw) {
        const trimmed = raw.trim();
        echoLine(trimmed);
        if (!trimmed) return;
        if (trimmed === '!!') {
            const last = history[history.length - 1];
            if (last) await run(last);
            else line(S.histEmpty);
            return;
        }
        history.push(trimmed);
        if (hasPipes(trimmed)) { line(S.pipes, 't-wrap'); return; }
        for (const seg of splitChain(trimmed)) {
            await runOne(seg);
        }
    }

    // ---------- tab completion ----------

    let lastTabVal = null;

    function allCommandNames() {
        return Object.keys(CMDS).concat(Object.keys(ALIASES)).sort();
    }

    async function pathCandidates(token) {
        const m = token.match(/^(.*\/)([^/]*)$/);
        const dirPart = m ? m[1] : '';
        const base = m ? m[2] : token;
        const dirAbs = resolvePath(dirPart || '.', cwd);
        if (needsChapters(dirAbs)) await loadChaptersDir();
        if (needsDiscord(dirAbs)) loadDiscordDir();
        const node = nodeAt(dirAbs);
        if (!node || node.t !== 'd' || node.noread) return [];
        return Object.keys(node.children)
            .filter((n) => (base.startsWith('.') || !n.startsWith('.')) && n.startsWith(base))
            .map((n) => ({ text: dirPart + n, dir: node.children[n].t === 'd' }));
    }

    function commonPrefix(strs) {
        if (!strs.length) return '';
        let p = strs[0];
        for (const s of strs) {
            while (!s.startsWith(p)) p = p.slice(0, -1);
        }
        return p;
    }

    function printCandidates(cands) {
        const names = cands.map((c) => c.text + (c.dir ? '/' : ''));
        const maxLen = Math.max(...names.map((n) => n.length)) + 2;
        const cols = Math.max(1, Math.floor(72 / maxLen));
        const rows = Math.ceil(names.length / cols);
        for (let r = 0; r < rows; r++) {
            const parts = [];
            for (let c = 0; c < cols; c++) {
                const n = names[c * rows + r];
                if (n !== undefined) parts.push(n.padEnd(maxLen));
            }
            line(parts.join('').trimEnd());
        }
    }

    async function complete() {
        const val = input.value;
        const m = val.match(/(?:^|\s)(\S*)$/);
        const token = m ? m[1] : '';
        const before = val.slice(0, val.length - token.length);
        const isFirst = before.trim() === '';

        let cands;
        if (isFirst) {
            cands = allCommandNames().filter((c) => c.startsWith(token)).map((c) => ({ text: c, dir: false }));
        } else {
            const toks = tokenize(val.slice(0, val.length - token.length));
            let cmdName = toks[0] ? toks[0].toLowerCase() : '';
            if (ALIASES[cmdName]) cmdName = ALIASES[cmdName].split(' ')[0];
            const cmd = CMDS[cmdName];
            if (cmd && cmd.complete) {
                const argIdx = toks.length - 1;
                const cust = cmd.complete(argIdx, token);
                if (cust && cust.length) {
                    cands = cust.map((c) => ({ text: c, dir: false }));
                }
            }
            if (!cands) cands = await pathCandidates(token);
        }

        if (!cands.length) { lastTabVal = val; return; }
        if (cands.length === 1) {
            const c = cands[0];
            input.value = before + c.text + (c.dir ? '/' : ' ');
            lastTabVal = null;
            return;
        }
        // multiple: extend common prefix, second Tab lists
        const cp = commonPrefix(cands.map((c) => c.text));
        if (cp.length > token.length) {
            input.value = before + cp;
            lastTabVal = null;
            return;
        }
        if (lastTabVal === val) {
            printCandidates(cands);
            lastTabVal = null;
            return;
        }
        lastTabVal = val;
    }

    // ---------- input handling ----------

    let histIdx = -1;

    function hasSelection() {
        const sel = window.getSelection();
        return sel && !sel.isCollapsed && sel.toString().length > 0;
    }

    function handleCtrlC() {
        if (mode === 'normal') {
            echoLine(input.value + '^C');
            input.value = '';
        } else if (mode === 'password') {
            endPasswordPrompt(true);
        } else if (mode === 'vim') {
            if (vimState === 'cmd') {
                vimState = 'normal';
                input.value = '';
                vimSetMsg('');
            } else {
                vimSetMsg(S.vimCtrlC);
            }
        }
        // ping handled by the document listener (input hidden)
    }

    input.addEventListener('keydown', (e) => {
        if (e.ctrlKey && !e.metaKey && (e.key === 'c' || e.key === 'C') && !hasSelection()) {
            e.preventDefault();
            handleCtrlC();
            return;
        }

        if (mode === 'vim') { vimKey(e); return; }

        if (mode === 'password') {
            if (e.key === 'Enter') {
                e.preventDefault();
                endPasswordPrompt(false);
            } else if (e.key === 'Escape') {
                e.preventDefault();
                endPasswordPrompt(true);
            }
            return;
        }

        if (mode !== 'normal') return;

        if (e.key === 'Enter') {
            const v = input.value;
            input.value = '';
            lastTabVal = null;
            run(v);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (histIdx > 0) { histIdx--; input.value = history[histIdx] || ''; }
            else if (histIdx === -1 && history.length) { histIdx = history.length - 1; input.value = history[histIdx]; }
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (histIdx >= 0 && histIdx < history.length - 1) { histIdx++; input.value = history[histIdx] || ''; }
            else { histIdx = history.length; input.value = ''; }
        } else if (e.key === 'Tab') {
            e.preventDefault();
            complete();
        } else if (e.key === 'Escape') {
            input.blur();
        } else if (e.ctrlKey && !e.metaKey && (e.key === 'l' || e.key === 'L')) {
            e.preventDefault();
            output.replaceChildren();
        } else if (e.ctrlKey && !e.metaKey && (e.key === 'u' || e.key === 'U')) {
            e.preventDefault();
            input.value = '';
        } else if (e.ctrlKey && !e.metaKey && (e.key === 'd' || e.key === 'D')) {
            if (!input.value) {
                e.preventDefault();
                echoLine('logout');
                line(S.exitMsg);
            }
        }
    });

    term.addEventListener('click', () => {
        if (hasSelection()) return;
        if (mode === 'ping') return;
        input.focus({ preventScroll: true });
    });

    // auto-focus only on pointer:fine when ≥60% visible and nothing else focused
    if ('IntersectionObserver' in window && window.matchMedia('(pointer: fine)').matches) {
        new IntersectionObserver((entries) => {
            const e = entries[0];
            const tag = document.activeElement && document.activeElement.tagName;
            const otherFocused = tag === 'INPUT' || tag === 'TEXTAREA';
            if (e.isIntersecting && !otherFocused) {
                input.focus({ preventScroll: true });
            }
        }, { threshold: 0.6 }).observe(term);
    }

    // ---------- chips ----------

    function typeAndRun(cmd) {
        input.focus({ preventScroll: true });
        if (REDUCED_MOTION) {
            run(cmd);
            return;
        }
        input.value = '';
        let i = 0;
        const step = () => {
            if (mode !== 'normal') { run(cmd); return; }
            i++;
            input.value = cmd.slice(0, i);
            if (i < cmd.length) setTimeout(step, 25);
            else {
                setTimeout(() => {
                    input.value = '';
                    run(cmd);
                }, 120);
            }
        };
        step();
    }

    if (chipsEl) {
        for (const c of S.chips) {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'chip';
            b.textContent = c;
            b.addEventListener('click', () => typeAndRun(c));
            chipsEl.append(b);
        }
    }

    // ---------- boot ----------

    function loginBanner() {
        const y = new Date(Date.now() - 86400000);
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const t = `${String(y.getHours()).padStart(2, '0')}:${String(y.getMinutes()).padStart(2, '0')}:${String(y.getSeconds()).padStart(2, '0')}`;
        line(`Last login: ${days[y.getDay()]} ${MONTHS[y.getMonth()]} ${String(y.getDate()).padStart(2)} ${t} ${y.getFullYear()} from 10.0.12.1`, 't-dim t-wrap');
        for (const l of S.welcome) line(l, 't-wrap');
    }

    // whitespace text nodes inside .term-screen render as stray blank lines
    for (const n of [...screen.childNodes]) {
        if (n.nodeType === 3 && !n.textContent.trim()) n.remove();
    }

    setPrompt();
    loginBanner();
})();
