
import Enemy from "./Enemy.js";
import MovingDirection from "./MovingDirection.js";

export default class EnemyController {

    enemyMap = [
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        [2, 2, 2, 3, 3, 3, 3, 2, 2, 2],
        [2, 2, 2, 3, 3, 3, 3, 2, 2, 2],
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        [2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
    ];

    enemyRows = [];

    direction = MovingDirection.right;

    xVelocity = 1;
    yVelocity = 0;

    moveDownTimerDefault = 30;
    moveDownTimer = 30;

    fireBulletTimerDefault = 100;
    fireBulletTimer = 100;

    constructor(canvas, enemyBulletController, playerBulletController) {
        this.canvas = canvas;
        this.enemyBulletController = enemyBulletController;
        this.playerBulletController = playerBulletController;

        this.createEnemies();

        this.enemyDeathSound = new Audio("./sounds/enemy-death.wav");
    }

    draw(ctx) {
        this.updateVelocityAndDirection();
        this.collisionDetection();
        this.drawEnemies(ctx);
        this.fireBullet();
    }

    collisionDetection() {
        this.enemyRows.forEach((row) => {
            for (let i = row.length - 1; i >= 0; i--) {
                const enemy = row[i];

                if (this.playerBulletController.collideWith(enemy)) {
                    this.enemyDeathSound.currentTime = 0;
                    this.enemyDeathSound.play();
                    row.splice(i, 1);
                }
            }
        });

        this.enemyRows = this.enemyRows.filter(row => row.length > 0);
    }

    fireBullet() {
        this.fireBulletTimer--;

        if (this.fireBulletTimer <= 0) {
            this.fireBulletTimer = this.fireBulletTimerDefault;

            const allEnemies = this.enemyRows.flat();

            if (allEnemies.length === 0) {
                return;
            }

            const enemyIndex = Math.floor(
                Math.random() * allEnemies.length
            );

            const enemy = allEnemies[enemyIndex];

            this.enemyBulletController.shoot(
                enemy.x + enemy.width / 2,
                enemy.y + enemy.height,
                -3
            );
        }
    }

    updateVelocityAndDirection() {
        const enemies = this.enemyRows.flat();

        if (enemies.length === 0) return;

        let changeDirection = false;

        for (const enemy of enemies) {
            if (
                this.direction === MovingDirection.right &&
                enemy.x + enemy.width >= this.canvas.width
            ) {
                changeDirection = true;
                break;
            }

            if (
                this.direction === MovingDirection.left &&
                enemy.x <= 0
            ) {
                changeDirection = true;
                break;
            }
        }

        if (changeDirection) {
            this.direction =
                this.direction === MovingDirection.right
                    ? MovingDirection.left
                    : MovingDirection.right;

            this.xVelocity = 0;
            this.yVelocity = 1;

            this.moveDownTimer = this.moveDownTimerDefault;
        } else if (this.yVelocity !== 0) {
            this.moveDownTimer--;

            if (this.moveDownTimer <= 0) {
                this.yVelocity = 0;
                this.xVelocity =
                    this.direction === MovingDirection.right ? 1 : -1;
            }
        } else {
            this.xVelocity =
                this.direction === MovingDirection.right ? 1 : -1;
        }
    }

    drawEnemies(ctx) {
        this.enemyRows.flat().forEach((enemy) => {
            enemy.move(this.xVelocity, this.yVelocity);
            enemy.draw(ctx);
        });
    }

    createEnemies() {
        this.enemyMap.forEach((row, rowIndex) => {
            this.enemyRows[rowIndex] = [];

            row.forEach((enemyNumber, enemyIndex) => {
                if (enemyNumber > 0) {
                    this.enemyRows[rowIndex].push(
                        new Enemy(
                            enemyIndex * 50,
                            rowIndex * 35,
                            enemyNumber
                        )
                    );
                }
            });
        });
    }

    collideWith(sprite) {
        return this.enemyRows
            .flat()
            .some(enemy => enemy.collideWith(sprite));
    }
}
